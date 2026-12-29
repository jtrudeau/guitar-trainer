// @ts-check
import { NOTES } from '../theory/fretboardSolver.js';

const DEVICE_STORAGE_KEY = 'guitar_trainer_audio_input_device_v1';
const SPARK_LABEL_PATTERN = /\b(spark|positive\s*grid|pg\s*spark)\b/i;

/**
 * Pure YIN pitch detector with parabolic interpolation.
 * Tuned for 6-string guitar range (~73 Hz Drop D / E2 82.4 Hz up to ~1175 Hz D6).
 *
 * @param {Float32Array} buf
 * @param {number} sampleRate
 * @param {{ minRms?: number, threshold?: number, minFreq?: number, maxFreq?: number }} [opts]
 */
export function detectPitchYIN(buf, sampleRate, opts = {}) {
  const minRms = opts.minRms ?? 0.01;
  const threshold = opts.threshold ?? 0.14;
  const minFreq = opts.minFreq ?? 70;
  const maxFreq = opts.maxFreq ?? 1200;

  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) {
    sumSq += buf[i] * buf[i];
  }
  const rms = Math.sqrt(sumSq / buf.length);
  if (rms < minRms) {
    return { rms, detected: false };
  }

  const halfLen = Math.floor(buf.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(halfLen - 2, Math.ceil(sampleRate / minFreq));
  if (maxTau <= minTau) {
    return { rms, detected: false };
  }

  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = buf[i] - buf[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let tauEstimate = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  // Fallback: if nothing crossed strict threshold, accept a very clean global minimum
  if (tauEstimate === -1) {
    let minVal = 1;
    let best = -1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        best = tau;
      }
    }
    if (best !== -1 && minVal < 0.22) {
      tauEstimate = best;
    }
  }

  if (tauEstimate <= 0) {
    return { rms, detected: false };
  }

  // Parabolic interpolation around tauEstimate for sub-sample cent precision
  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < maxTau) {
    const s0 = cmndf[tauEstimate - 1];
    const s1 = cmndf[tauEstimate];
    const s2 = cmndf[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-9) {
      const shift = (s2 - s0) / denom;
      if (Math.abs(shift) <= 1) {
        betterTau = tauEstimate + shift;
      }
    }
  }

  const freq = sampleRate / betterTau;
  if (!Number.isFinite(freq) || freq < minFreq || freq > maxFreq) {
    return { rms, detected: false };
  }

  const exactMidi = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(exactMidi);
  const cents = Math.round((exactMidi - midi) * 100);
  const clarity = Math.max(0, Math.min(1, 1 - cmndf[tauEstimate]));
  const noteName = NOTES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;

  return {
    detected: true,
    freq,
    midi,
    cents,
    clarity,
    rms,
    noteName,
    octave,
    isInTune: Math.abs(cents) <= 5
  };
}

/**
 * Classifies an audioinput device label to highlight Positive Grid Spark 2 / USB interfaces.
 */
export function classifyAudioInputDevice(device) {
  const label = (device?.label || '').trim();
  const isSpark = SPARK_LABEL_PATTERN.test(label);
  const isUsbInterface =
    isSpark || /\b(usb|scarlett|focusrite|apollo|motu|audient|presonus|line\s*6|helix|katana|boss|fender|mustang|irig|yamaha|steinberg|audio\s*interface)\b/i.test(label);
  return {
    deviceId: device?.deviceId || 'default',
    label: label || 'System Default Input',
    isSpark,
    isUsbInterface,
    badge: isSpark ? '⚡ Spark USB' : isUsbInterface ? '🔌 USB Interface' : '🎙️ Mic'
  };
}

export function loadPreferredInputDeviceId() {
  try {
    return localStorage.getItem(DEVICE_STORAGE_KEY) || '';
  } catch (_) {
    return '';
  }
}

export function savePreferredInputDeviceId(deviceId) {
  try {
    if (deviceId) localStorage.setItem(DEVICE_STORAGE_KEY, deviceId);
    else localStorage.removeItem(DEVICE_STORAGE_KEY);
  } catch (_) {}
}

export async function enumerateGuitarInputDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter(d => d.kind === 'audioinput')
    .map((d, idx) => {
      const classified = classifyAudioInputDevice(d);
      if (!d.label) {
        classified.label = idx === 0 ? 'Default Audio Input (grant permission to see Spark 2)' : `Audio Input ${idx + 1}`;
      }
      return classified;
    });
}

/**
 * Upgraded live guitar input with explicit Spark 2 USB-C device selection,
 * 4096-sample YIN pitch detection, adjustable noise gate, live RMS meter,
 * and tuner frames.
 */
export class SparkAudioInput {
  constructor({ getAudioContext, onNoteOn, onPitchFrame, onStatusChange }) {
    this.getAudioContext = getAudioContext;
    this.onNoteOn = onNoteOn;
    this.onPitchFrame = onPitchFrame;
    this.onStatusChange = onStatusChange;

    this.active = false;
    this.selectedDeviceId = loadPreferredInputDeviceId();
    this.activeDeviceLabel = '';
    this.isSparkActive = false;
    this.noiseGateRms = 0.012; // Standard gate; tunable for DI vs mic

    this.stream = null;
    this.sourceNode = null;
    this.analyser = null;
    this.buf = null;
    this.rafId = null;

    this.lastDetectedMidi = null;
    this.lastNoteTime = 0;
    this.lastRms = 0;
    this.stableCount = 0;
    this.candidateMidi = null;
  }

  setNoiseGate(rms) {
    this.noiseGateRms = Math.max(0.003, Math.min(0.08, Number(rms) || 0.012));
  }

  async setDeviceId(deviceId) {
    this.selectedDeviceId = deviceId || '';
    savePreferredInputDeviceId(this.selectedDeviceId);
    if (this.active) {
      await this.restart();
    }
  }

  async restart() {
    this.stop();
    return await this.start();
  }

  async toggle() {
    if (this.active) {
      this.stop();
      return false;
    }
    return await this.start();
  }

  async start() {
    const ctx = this.getAudioContext();
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser audio input is not available in this context.');
    }

    // Check devices first; auto-prefer Spark 2 if user hasn't explicitly chosen another device
    let targetDeviceId = this.selectedDeviceId;
    if (!targetDeviceId) {
      const devices = await enumerateGuitarInputDevices();
      const spark = devices.find(d => d.isSpark);
      if (spark) {
        targetDeviceId = spark.deviceId;
      }
    }

    const audioConstraints = {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1
    };
    if (targetDeviceId && targetDeviceId !== 'default') {
      audioConstraints.deviceId = { ideal: targetDeviceId };
    }

    this.stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
    const track = this.stream.getAudioTracks()[0];
    const trackLabel = track?.label || 'Audio Input';
    const trackSettings = track?.getSettings ? track.getSettings() : {};
    if (trackSettings.deviceId) {
      this.selectedDeviceId = trackSettings.deviceId;
    }
    const classified = classifyAudioInputDevice({
      deviceId: this.selectedDeviceId,
      label: trackLabel
    });
    this.activeDeviceLabel = classified.label;
    this.isSparkActive = classified.isSpark;

    this.sourceNode = ctx.createMediaStreamSource(this.stream);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 4096;
    this.analyser.smoothingTimeConstant = 0;
    this.buf = new Float32Array(this.analyser.fftSize);
    this.sourceNode.connect(this.analyser);

    this.active = true;
    this.emitStatus();
    this.loop(ctx);
    return true;
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch (_) {}
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
    }
    this.stream = null;
    this.sourceNode = null;
    this.analyser = null;
    this.lastDetectedMidi = null;
    this.stableCount = 0;
    this.candidateMidi = null;
    this.emitStatus();
  }

  emitStatus() {
    if (this.onStatusChange) {
      this.onStatusChange({
        active: this.active,
        deviceId: this.selectedDeviceId,
        label: this.activeDeviceLabel,
        isSpark: this.isSparkActive,
        noiseGateRms: this.noiseGateRms
      });
    }
  }

  loop(ctx) {
    if (!this.active || !this.analyser || !this.buf) return;
    this.analyser.getFloatTimeDomainData(this.buf);

    const frame = detectPitchYIN(this.buf, ctx.sampleRate, {
      minRms: this.noiseGateRms,
      threshold: 0.14
    });

    if (this.onPitchFrame) {
      this.onPitchFrame(frame);
    }

    const now = performance.now();
    if (frame.detected && frame.midi >= 38 && frame.midi <= 88) {
      if (this.candidateMidi === frame.midi) {
        this.stableCount++;
      } else {
        this.candidateMidi = frame.midi;
        this.stableCount = 1;
      }

      const rmsJump = frame.rms > this.lastRms * 1.45 && frame.rms > this.noiseGateRms * 1.8;
      const isNewAttack =
        this.stableCount >= 2 &&
        (frame.midi !== this.lastDetectedMidi ||
          now - this.lastNoteTime > 300 ||
          (rmsJump && now - this.lastNoteTime > 120));

      if (isNewAttack) {
        this.lastDetectedMidi = frame.midi;
        this.lastNoteTime = now;
        if (this.onNoteOn) {
          this.onNoteOn({
            midi: frame.midi,
            freq: frame.freq,
            cents: frame.cents,
            rms: frame.rms,
            clarity: frame.clarity,
            noteName: frame.noteName,
            octave: frame.octave,
            source: this.isSparkActive ? 'spark-usb' : 'audio-in',
            deviceLabel: this.activeDeviceLabel,
            timestamp: now
          });
        }
      }
    } else if (!frame.detected || frame.rms < this.noiseGateRms * 0.85) {
      this.stableCount = 0;
      if (now - this.lastNoteTime > 220) {
        this.lastDetectedMidi = null;
      }
    }

    this.lastRms = frame.rms || 0;
    this.rafId = requestAnimationFrame(() => this.loop(ctx));
  }
}
