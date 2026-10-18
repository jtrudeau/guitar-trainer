import { useState } from "react";

const progression = [
  { name: "Dm7", roman: "ii⁷", color: "#d5a263", shape: ["–", "5", "3", "5", "3", "–"], guide: "Hold the shared F. Move only the voices that need to travel." },
  { name: "G7", roman: "V⁷", color: "#89b6aa", shape: ["3", "2", "3", "4", "3", "–"], guide: "Resolve the seventh down by step; keep the upper voices close." },
  { name: "Cmaj7", roman: "I▵7", color: "#c99a82", shape: ["–", "3", "2", "4", "5", "–"], guide: "Land softly on the tonic. Listen for the half-step resolution." },
];
const strings = ["E", "A", "D", "G", "B", "e"];

export function VoiceLeadingSession() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>(["–", "–", "–", "–", "–", "–"]);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [playing, setPlaying] = useState(false);
  const current = progression[step];
  const completed = progression.slice(0, step).length;
  const hits = selected.reduce((n, fret, i) => n + (fret === current.shape[i] ? 1 : 0), 0);
  const activeCount = current.shape.filter((f) => f !== "–").length;
  const accurate = hits >= activeCount;

  function changeStep(next: number) {
    setStep(next);
    setSelected(["–", "–", "–", "–", "–", "–"]);
    setChecked(false);
    setHint(false);
  }
  function choose(stringIndex: number, fret: string) {
    setSelected((prev) => prev.map((value, index) => index === stringIndex ? fret : value));
    setChecked(false);
  }

  return (
    <main className="vl-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap');
        *{box-sizing:border-box}.vl-app{--bg:#171816;--panel:#20211e;--raised:#262722;--line:#383a34;--soft:#989990;--ink:#ece9df;--gold:#d6a667;min-height:100dvh;background:radial-gradient(ellipse at 84% 2%,#333026 0%,transparent 30%),var(--bg);color:var(--ink);font-family:'Manrope',sans-serif;padding:0 34px 40px;overflow:hidden}
        .vl-app button{font:inherit;color:inherit;cursor:pointer}.vl-header{height:72px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff12;max-width:1440px;margin:auto}
        .vl-brand{display:flex;align-items:center;gap:12px;font-size:13px;font-weight:800;letter-spacing:.02em}.brand-mark{height:31px;width:31px;border:1px solid #c99658;border-radius:9px;display:grid;place-items:center;color:var(--gold);font:500 14px 'DM Mono';transform:rotate(-4deg)}.brand-name{color:#f1eee5}.brand-name small{display:block;color:#84867e;font-size:9px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;margin-top:3px}
        .header-center{display:flex;gap:28px;align-items:center;color:#a5a69e;font-size:11px}.header-center span{display:flex;align-items:center;gap:8px}.live-dot{width:6px;height:6px;border-radius:99px;background:#83ad91;box-shadow:0 0 0 4px #83ad911a}.header-right{display:flex;align-items:center;gap:14px;font:11px 'DM Mono';color:#a3a49d}.icon-button{width:34px;height:34px;border:1px solid var(--line);background:transparent;border-radius:10px;color:#bbb!important}
        .vl-main{max-width:1440px;margin:0 auto;padding-top:33px}.eyebrow{font:10px 'DM Mono';letter-spacing:.17em;text-transform:uppercase;color:var(--gold)}.topline{display:flex;justify-content:space-between;align-items:flex-end}.title{font:500 clamp(28px,3vw,38px) 'Newsreader',serif;letter-spacing:-.035em;margin:9px 0 5px}.subtitle{font-size:12px;color:#96978f;margin:0}.session-tools{display:flex;gap:8px}.quiet-btn,.gold-btn{height:37px;padding:0 14px;border-radius:9px;border:1px solid var(--line);background:#242520;color:#cbc9bf!important;font-size:11px;font-weight:700}.gold-btn{background:var(--gold);color:#241e16!important;border-color:var(--gold);box-shadow:0 5px 18px #d6a66718}.quiet-btn:hover,.icon-button:hover{border-color:#79715f;background:#2b2b26}
        .session-grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:21px;margin-top:28px}.workspace{min-width:0}.stepper{display:flex;align-items:center;margin-bottom:17px}.step-item{display:flex;align-items:center;gap:10px;position:relative;flex:1}.step-circle{width:27px;height:27px;border-radius:50%;border:1px solid #44463f;color:#979990;display:grid;place-items:center;font:10px 'DM Mono';background:#1d1e1a;z-index:1}.step-item.current .step-circle{background:#d6a667;color:#211b13;border-color:#d6a667}.step-item.done .step-circle{border-color:#728f7c;color:#94b29d}.step-label{font-size:10px;color:#86877f;white-space:nowrap}.step-item.current .step-label{color:#e9e4d8}.step-rule{height:1px;background:#3b3c35;flex:1;margin:0 13px}.step-item:last-child{flex:0}
        .surface{border:1px solid #3a3b35;background:linear-gradient(135deg,#23241f,#1f201c 70%);border-radius:14px;box-shadow:0 16px 45px #0002}.practice-card{padding:20px 21px 18px}.exercise-head{display:flex;justify-content:space-between;align-items:flex-start}.card-kicker{font:9px 'DM Mono';color:#8f9188;letter-spacing:.15em;text-transform:uppercase}.chord-heading{display:flex;align-items:baseline;gap:12px;margin:7px 0 0}.chord-heading strong{font:500 29px 'Newsreader';letter-spacing:-.04em}.chord-heading em{font:10px 'DM Mono';font-style:normal;color:var(--gold);background:#d6a66714;padding:5px 7px;border-radius:5px}.target-meta{display:flex;gap:7px;margin-top:8px}.target-meta span{font:9px 'DM Mono';color:#a2a39b;border:1px solid #3b3d36;padding:5px 8px;border-radius:5px}.target-meta b{color:#e3dfd3;font-weight:500}.listen-btn{background:#2b2c27;border:1px solid #41423b;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:700!important;display:flex;gap:7px;align-items:center}.listen-btn.is-playing{color:var(--gold);border-color:#796544}.play-symbol{font-size:12px;color:var(--gold)}
        .move-banner{margin-top:19px;background:#d6a6670b;border:1px solid #d6a66722;border-radius:8px;padding:10px 12px;display:flex;align-items:center;gap:10px;font-size:11px;color:#ccc7b9}.move-icon{font:13px 'DM Mono';color:var(--gold)}.move-banner b{font-weight:700;color:#e2d4bb}
        .fretboard-wrap{margin-top:18px;background:#1b1c18;border:1px solid #343630;border-radius:10px;overflow:hidden}.board-top{height:35px;display:flex;align-items:center;justify-content:space-between;padding:0 13px;border-bottom:1px solid #30312b;color:#898b83;font:9px 'DM Mono';letter-spacing:.07em}.board-top strong{color:#c2c0b5;font-weight:400}.fretboard{padding:10px 13px 6px}.fret-numbers{display:grid;grid-template-columns:30px repeat(7,minmax(0,1fr));gap:5px;height:18px;color:#767870;font:9px 'DM Mono';text-align:center}.string-row{height:29px;display:grid;grid-template-columns:30px repeat(7,minmax(0,1fr));gap:5px;align-items:center;position:relative}.string-row:before{content:'';position:absolute;left:30px;right:0;height:1px;background:linear-gradient(90deg,#887c61,#5e5848);opacity:.75}.string-name{position:relative;z-index:1;color:#a4a59c;font:10px 'DM Mono'}.fret-cell{height:24px;border:0;background:transparent;position:relative;display:grid;place-items:center;padding:0;z-index:1}.fret-cell:after{content:'';height:100%;width:1px;background:#44453d;position:absolute;right:-3px;top:0}.fret-cell:first-of-type:after{background:#c6b58e;width:2px}.fret-cell.open{font:10px 'DM Mono';color:#a1a197}.note-dot{width:19px;height:19px;border-radius:50%;background:#44463f;border:1px solid #606158;display:grid;place-items:center;font:9px 'DM Mono';color:#cfcec4;transition:transform .15s,background .15s}.fret-cell:hover .note-dot{transform:scale(1.13);background:#64604e}.note-dot.selected{background:#d6a667;border-color:#e6bb83;color:#282016;box-shadow:0 0 0 3px #d6a66724}.note-dot.target{background:#d6a667;color:#252016;border-color:#d6a667}.note-dot.hinted{box-shadow:0 0 0 3px #d6a66745}.board-legend{display:flex;gap:16px;padding:8px 13px 10px;border-top:1px solid #2d2e28;color:#85877e;font-size:9px}.legend-item{display:flex;align-items:center;gap:6px}.legend-dot{width:8px;height:8px;border-radius:50%;background:#d6a667}.legend-dot.current{background:#45473f;border:1px solid #77786e}
        .feedback-row{display:flex;align-items:center;justify-content:space-between;margin-top:15px;min-height:43px}.feedback{font-size:11px;color:#a7a89f;display:flex;align-items:center;gap:9px}.feedback-mark{width:20px;height:20px;border:1px solid #4a4c44;border-radius:50%;display:grid;place-items:center;font-size:10px;color:#aaa}.feedback.good{color:#a6c2a9}.feedback.good .feedback-mark{border-color:#6c9a75;color:#98bd9d}.feedback.needs-work{color:#e0b282}.feedback.needs-work .feedback-mark{border-color:#9a7753;color:#e0b282}.check-btn{height:38px;padding:0 16px;border-radius:8px;border:0;background:#d6a667;color:#251d13!important;font-size:11px;font-weight:800!important}.check-btn:hover{background:#e4b77a}.next-btn{height:38px;padding:0 15px;border-radius:8px;border:1px solid #566f5c;background:#29352d;color:#b8d1bc!important;font-size:11px;font-weight:700!important}
        .aside{display:flex;flex-direction:column;gap:14px}.side-card{padding:17px}.side-title{font-size:11px;font-weight:800;color:#e6e2d8;display:flex;justify-content:space-between;align-items:center}.side-title small{font:9px 'DM Mono';color:#85877e;font-weight:400}.flow-list{margin-top:17px;display:flex;flex-direction:column;gap:0}.flow-chord{width:100%;text-align:left;border:0;border-top:1px solid #363831;background:transparent;padding:12px 2px;display:flex;align-items:center;gap:11px}.flow-chord:first-child{border-top:0}.flow-num{font:9px 'DM Mono';color:#76786f;width:17px}.flow-name{font:500 18px 'Newsreader';width:60px}.flow-roman{font:9px 'DM Mono';color:#8f9088;flex:1}.flow-state{font-size:9px;color:#8e9087}.flow-chord.active .flow-name{color:var(--gold)}.flow-chord.active{background:linear-gradient(90deg,#d6a6670b,transparent)}.flow-chord.done .flow-state{color:#95b79c}.progress-track{height:3px;background:#393a34;border-radius:4px;margin-top:4px;overflow:hidden}.progress-fill{height:100%;background:#d6a667;border-radius:4px;transition:width .3s}
        .coach-card{padding:17px 17px 16px;background:linear-gradient(145deg,#292820,#22231f);border-color:#494338}.coach-label{font:9px 'DM Mono';letter-spacing:.13em;color:#c4a879;text-transform:uppercase}.coach-quote{font:500 19px 'Newsreader';line-height:1.24;color:#e5dfd1;margin:12px 0 9px}.coach-copy{font-size:10px;line-height:1.65;color:#a4a399;margin:0}.hint-btn{margin-top:14px;padding:0;border:0;background:transparent;color:#d7b778!important;font-size:10px;font-weight:700!important;display:flex;align-items:center;gap:7px}.hint-copy{font-size:10px;color:#d6bf93;background:#d6a66710;border-radius:6px;padding:9px;margin-top:10px;line-height:1.5}
        .bottom-bar{margin-top:17px;display:flex;align-items:center;justify-content:space-between;color:#82847c;font:9px 'DM Mono'}.keyboard{border:1px solid #41423b;border-radius:4px;padding:3px 5px;color:#b1b1a8;margin-left:4px}.bottom-left{display:flex;align-items:center;gap:8px}.bottom-right{display:flex;gap:7px;align-items:center}.session-status{color:#a1b8a2}
        @media(max-width:900px){.vl-app{padding:0 20px 30px}.session-grid{grid-template-columns:1fr}.aside{display:grid;grid-template-columns:1fr 1fr}.side-card{min-width:0}.header-center{gap:12px}.header-center span:last-child{display:none}}
        @media(max-width:600px){.vl-app{padding:0 14px 24px}.vl-header{height:60px}.header-center{display:none}.header-right{gap:7px}.vl-main{padding-top:23px}.topline{align-items:flex-start;gap:15px;flex-direction:column}.session-tools{align-self:stretch}.session-tools button{flex:1}.session-grid{margin-top:20px;gap:14px}.step-label{font-size:8px}.step-rule{margin:0 6px}.step-item{gap:5px}.step-circle{width:23px;height:23px}.practice-card{padding:16px 12px 13px}.exercise-head{gap:8px}.chord-heading strong{font-size:26px}.listen-btn{padding:8px;font-size:9px}.fretboard{padding:8px 8px 5px}.fret-numbers,.string-row{grid-template-columns:23px repeat(7,minmax(0,1fr));gap:2px}.string-row:before{left:23px}.fret-cell:after{right:-1px}.note-dot{width:17px;height:17px;font-size:8px}.fret-cell{height:25px}.feedback-row{align-items:flex-start;gap:10px;flex-direction:column}.feedback-row>div:last-child{width:100%}.check-btn,.next-btn{width:100%}.aside{display:flex}.bottom-bar{gap:10px;align-items:flex-start;flex-direction:column}.bottom-right{align-self:flex-end}.target-meta span{font-size:8px;padding:4px 6px}}
        .fret-numbers{grid-template-columns:30px repeat(8,minmax(0,1fr))}.string-row{grid-template-columns:30px repeat(8,minmax(0,1fr))}@media(max-width:600px){.fret-numbers,.string-row{grid-template-columns:23px repeat(8,minmax(0,1fr))}}
      `}</style>
      <header className="vl-header">
        <div className="vl-brand"><span className="brand-mark">ƒ</span><span className="brand-name">Fretboard Study<small>Guitar mastery studio</small></span></div>
        <div className="header-center"><span><i className="live-dot" />Session in progress</span><span>VOICE LEADING <b style={{ color: "#dbd8ce", fontWeight: 600 }}>·</b> 03 / 08</span></div>
        <div className="header-right"><span>42 BPM</span><button className="icon-button" aria-label="Session settings">···</button></div>
      </header>
      <div className="vl-main">
        <div className="topline">
          <div><div className="eyebrow">Guided practice / Session 04</div><h1 className="title">Smooth changes in C major</h1><p className="subtitle">Three chords. One connected line. Let each voice take the shortest route.</p></div>
          <div className="session-tools"><button className="quiet-btn" onClick={() => changeStep(0)}>↺ &nbsp;Restart</button><button className="gold-btn" onClick={() => setPlaying(!playing)}>{playing ? "Ⅱ  Pause session" : "▶  Play session"}</button></div>
        </div>
        <div className="session-grid">
          <section className="workspace">
            <div className="stepper">
              {progression.map((chord, i) => <div className={`step-item ${i === step ? "current" : ""} ${i < step ? "done" : ""}`} key={chord.name}>
                <div className="step-circle">{i < step ? "✓" : `0${i + 1}`}</div><span className="step-label">{i === 0 ? "Prepare" : i === 1 ? "Connect" : "Resolve"}</span>{i < 2 && <div className="step-rule" />}
              </div>)}
            </div>
            <div className="surface practice-card">
              <div className="exercise-head">
                <div><div className="card-kicker">STEP 0{step + 1} &nbsp;·&nbsp; PLAY THIS VOICING</div><div className="chord-heading"><strong>{current.name}</strong><em>{current.roman}</em></div><div className="target-meta"><span>KEY <b>C major</b></span><span>POSITION <b>3–5</b></span><span>VOICE <b>4-note drop 2</b></span></div></div>
                <button className={`listen-btn ${playing ? "is-playing" : ""}`} onClick={() => setPlaying(!playing)}><span className="play-symbol">{playing ? "Ⅱ" : "▶"}</span>{playing ? "Listening…" : "Hear target"}</button>
              </div>
              <div className="move-banner"><span className="move-icon">↗</span><span><b>From {step === 0 ? "the open position" : progression[step - 1].name} to {current.name}:</b> {current.guide}</span></div>
              <div className="fretboard-wrap">
                <div className="board-top"><span>NECK VIEW <strong>·</strong> FRETS 1–7</span><span>Choose notes to build the voicing</span></div>
                <div className="fretboard">
                  <div className="fret-numbers"><span /><span>○</span>{["1", "2", "3", "4", "5", "6", "7"].map((n) => <span key={n}>{n}</span>)}</div>
                  {strings.map((string, stringIndex) => <div className="string-row" key={string}>
                    <span className="string-name">{string}</span>
                    {["–", "1", "2", "3", "4", "5", "6", "7"].map((fret, fretIndex) => {
                      const isTarget = fret === current.shape[stringIndex];
                      const isChosen = fret === selected[stringIndex];
                      return <button key={`${string}-${fret}`} className={`fret-cell ${fret === "–" ? "open" : ""}`} onClick={() => choose(stringIndex, fret)} aria-label={`${string} string fret ${fret === "–" ? "open" : fret}`}>
                        {fret === "–" ? (stringIndex === 0 || stringIndex === 5 ? "×" : "○") : (isChosen || (hint && isTarget) ? <span className={`note-dot ${isChosen ? "selected" : ""} ${hint && isTarget ? "hinted" : ""}`}>{isChosen ? "●" : ""}</span> : null)}
                      </button>;
                    })}
                  </div>)}
                </div>
                <div className="board-legend"><span className="legend-item"><i className="legend-dot" />Your selected note</span><span className="legend-item"><i className="legend-dot current" />String / fret position</span><span style={{ marginLeft: "auto" }}>Click a fret to choose</span></div>
              </div>
              <div className="feedback-row">
                {checked ? <div className={`feedback ${accurate ? "good" : "needs-work"}`}><span className="feedback-mark">{accurate ? "✓" : "!"}</span><span>{accurate ? "Beautifully connected. All four voices are in place." : `${hits} of ${activeCount} guide tones found. Keep the voices close and try again.`}</span></div> : <div className="feedback"><span className="feedback-mark">♪</span><span>Build the highlighted shape, then check your voicing.</span></div>}
                <div>{checked && accurate && step < progression.length - 1 ? <button className="next-btn" onClick={() => changeStep(step + 1)}>Next chord &nbsp;→</button> : <button className="check-btn" onClick={() => setChecked(true)}>Check voicing &nbsp;↗</button>}</div>
              </div>
            </div>
            <div className="bottom-bar"><div className="bottom-left"><span className="session-status">● &nbsp;Progress saved</span><span>·</span><span>Use headphones for best results</span></div><div className="bottom-right"><span>SPACE</span><span className="keyboard">Play / pause</span></div></div>
          </section>
          <aside className="aside">
            <div className="surface side-card">
              <div className="side-title">Chord path <small>{step + 1} / 3</small></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${((step + (checked && accurate ? 1 : 0)) / 3) * 100}%` }} /></div>
              <div className="flow-list">{progression.map((chord, i) => <button key={chord.name} className={`flow-chord ${i === step ? "active" : ""} ${i < step ? "done" : ""}`} onClick={() => changeStep(i)}>
                <span className="flow-num">0{i + 1}</span><span className="flow-name">{chord.name}</span><span className="flow-roman">{chord.roman}</span><span className="flow-state">{i < step ? "Done ✓" : i === step ? "Now" : "Next"}</span>
              </button>)}</div>
            </div>
            <div className="surface coach-card">
              <div className="coach-label">A note from your coach</div>
              <p className="coach-quote">“Good voice leading is mostly about what you don’t move.”</p>
              <p className="coach-copy">Listen for common tones first. Let those fingers stay put, then guide the remaining notes by the smallest interval.</p>
              {hint && <div className="hint-copy">For {current.name}, aim for frets {current.shape.map((f, i) => f !== "–" ? `${strings[i]}${f}` : null).filter(Boolean).join(" · ")}. Start with the notes that stay put.</div>}
              <button className="hint-btn" onClick={() => setHint(!hint)}>{hint ? "Hide fretboard hint" : "Reveal a fretboard hint"} <span>→</span></button>
            </div>
            <div className="surface side-card" style={{ padding: "14px 16px" }}>
              <div className="side-title">Session focus <small>4 MIN</small></div>
              <div style={{ display: "flex", gap: 10, marginTop: 13, alignItems: "center" }}><span style={{ color: "#d4a465", font: "15px 'DM Mono'" }}>↕</span><span style={{ fontSize: 10, lineHeight: 1.55, color: "#a5a69d" }}>Keep each inner voice moving by a tone or less. Slow is smooth; smooth is musical.</span></div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
