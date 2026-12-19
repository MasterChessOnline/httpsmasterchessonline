/**
 * First-frame placeholder for paid-ad landings (/ig, /start, /ads/*).
 * Ad traffic arrives on slow mobile connections; this paints a real board and
 * the ad's promise before the interactive page has loaded.
 */
const LIGHT = "#e9d7ae";
const DARK = "#8a6a3c";

export default function AdLandingPending() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#0b0b0d",
        color: "#f4f1e8",
        fontFamily: "system-ui,sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "14px 12px",
      }}
    >
      <div style={{ fontWeight: 800, letterSpacing: ".02em", fontSize: 14, color: "#e2b857" }}>MasterChess</div>
      <div style={{ fontWeight: 800, fontSize: 18, marginTop: 10 }}>Free chess · your move</div>
      <div style={{ fontSize: 11, opacity: 0.65, marginTop: 2 }}>Tap a piece to start. No account needed.</div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(8,1fr)",
          width: "min(92vw,420px)",
          aspectRatio: "1",
          marginTop: 14,
          borderRadius: 8,
          overflow: "hidden",
          boxShadow: "0 0 0 1px rgba(226,184,87,.35)",
        }}
      >
        {Array.from({ length: 64 }, (_, i) => (
          <div key={i} style={{ background: (Math.floor(i / 8) + (i % 8)) % 2 ? DARK : LIGHT }} />
        ))}
      </div>
      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 14 }}>Loading the board…</div>
    </div>
  );
}
