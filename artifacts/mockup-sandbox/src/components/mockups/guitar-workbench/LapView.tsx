import { useState, type CSSProperties } from "react";

export function LapView() {
  const [zoom, setZoom] = useState(1.16);

  const setZoomLevel = (next: number) => {
    setZoom(Math.min(1.42, Math.max(1, Number(next.toFixed(2)))));
  };

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        background: "#111310",
        color: "#f4f0e5",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          background: "#13110f",
        }}
      >
        <iframe
          title="Guitar Mastery Studio — Lap View"
          src="/__mockup/guitar-trainer-redesign/index.html"
          style={{
            display: "block",
            width: `${100 / zoom}%`,
            height: `${100 / zoom}%`,
            border: 0,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 18,
          top: 16,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 13px",
          border: "1px solid rgba(232, 219, 190, .18)",
          borderRadius: 7,
          background: "rgba(20, 22, 18, .91)",
          boxShadow: "0 8px 24px rgba(0,0,0,.22)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 99,
            background: "#e2b96f",
            boxShadow: "0 0 0 3px rgba(226,185,111,.14)",
          }}
        />
        <span
          style={{
            fontSize: 11,
            lineHeight: 1,
            fontWeight: 750,
            letterSpacing: ".14em",
            color: "#e9d8b5",
          }}
        >
          LAP VIEW
        </span>
        <span
          style={{
            width: 1,
            height: 15,
            background: "rgba(232,219,190,.2)",
          }}
        />
        <span style={{ fontSize: 11, color: "#b9b5a9" }}>
          DISTANCE-READY
        </span>
      </div>

      <div
        role="group"
        aria-label="Workbench magnification"
        style={{
          position: "absolute",
          right: 18,
          bottom: 18,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 7,
          border: "1px solid rgba(232, 219, 190, .2)",
          borderRadius: 9,
          background: "rgba(20, 22, 18, .95)",
          boxShadow: "0 10px 30px rgba(0,0,0,.32)",
          zIndex: 10,
        }}
      >
        <span
          style={{
            padding: "0 8px",
            minWidth: 50,
            textAlign: "center",
            fontSize: 12,
            fontVariantNumeric: "tabular-nums",
            fontWeight: 700,
            color: "#e8d3a9",
          }}
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          aria-label="Decrease magnification"
          onClick={() => setZoomLevel(zoom - 0.08)}
          disabled={zoom <= 1}
          style={buttonStyle}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Increase magnification"
          onClick={() => setZoomLevel(zoom + 0.08)}
          disabled={zoom >= 1.42}
          style={buttonStyle}
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel(1.16)}
          style={{
            ...buttonStyle,
            width: "auto",
            padding: "0 12px",
            fontSize: 11,
            letterSpacing: ".07em",
            textTransform: "uppercase",
          }}
        >
          Reset
        </button>
      </div>
    </main>
  );
}

const buttonStyle: CSSProperties = {
  width: 40,
  height: 40,
  display: "grid",
  placeItems: "center",
  border: "1px solid rgba(232, 219, 190, .22)",
  borderRadius: 6,
  background: "#292b24",
  color: "#f3ead8",
  fontSize: 22,
  lineHeight: 1,
  fontWeight: 500,
  cursor: "pointer",
};
