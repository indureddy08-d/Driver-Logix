import { useEffect, useRef, useState } from "react";

function fmtTime(date) {
  if (!date) return "—";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function fmtElapsed(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function fmtHours(h) {
  if (h === null || h === undefined) return "—";
  let hrs  = Math.floor(h);
  let mins = Math.round((h - hrs) * 60);
  if (mins === 60) { hrs += 1; mins = 0; }
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export default function HeaderDutyControl({ session }) {
  const { status, startedAt, endedAt, now, elapsed,
          remainingOnDuty, remainingDriving,
          startDuty, endDuty, resetDuty } = session;

  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const isActive = status === "active";
  const isEnded  = status === "ended";
  const isIdle   = status === "idle";

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleToggle() {
    if (isActive) endDuty();
    else startDuty();
  }

  const dotColor = isActive ? "#059669" : isEnded ? "#94a3b8" : "#cbd5e1";
  const statusText = isActive ? "On Duty" : isEnded ? "Session Ended" : "Off Duty";
  const statusColor = isActive ? "#059669" : "#94a3b8";

  return (
    <div ref={ref} style={{ position: "relative" }}>

      {/* Pill trigger */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "7px 12px",
          background: open ? "#f1f5f9" : "#fff",
          border: `1.5px solid ${isActive ? "#bbf7d0" : "#e2e8f0"}`,
          borderRadius: 8, cursor: "pointer",
          transition: "all .15s", fontFamily: "inherit",
        }}
      >
        {/* Status dot */}
        <span style={{
          width: 8, height: 8, borderRadius: "50%",
          background: dotColor, flexShrink: 0,
          boxShadow: isActive ? "0 0 0 3px rgba(5,150,105,.15)" : "none",
        }} />

        {/* Label */}
        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Session</span>

        {/* Status */}
        <span style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>{statusText}</span>

        {/* Elapsed when active */}
        {isActive && (
          <span style={{ fontSize: 11, fontWeight: 600, color: "#059669", fontFamily: "monospace", background: "#f0fdf4", padding: "2px 6px", borderRadius: 4 }}>
            {fmtElapsed(elapsed)}
          </span>
        )}

        {/* Toggle switch */}
        <span
          onClick={e => { e.stopPropagation(); handleToggle(); }}
          style={{
            width: 28, height: 16, borderRadius: 8,
            background: isActive ? "#059669" : "#e2e8f0",
            position: "relative", display: "inline-block",
            transition: "background .2s", flexShrink: 0, cursor: "pointer",
          }}
        >
          <span style={{
            position: "absolute", top: 2,
            left: isActive ? 14 : 2,
            width: 12, height: 12, borderRadius: "50%",
            background: "#fff", transition: "left .2s",
            boxShadow: "0 1px 3px rgba(0,0,0,.2)",
          }} />
        </span>

        {/* Chevron */}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", right: 0,
          width: 280, background: "#fff",
          border: "1.5px solid #e2e8f0", borderRadius: 12,
          boxShadow: "0 8px 32px rgba(0,0,0,.12)",
          zIndex: 500, overflow: "hidden",
        }}>

          {/* Header */}
          <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>Session Tracker</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
              Live duty timer — separate from ELD logs
            </div>
          </div>

          {/* Idle */}
          {isIdle && (
            <div style={{ padding: "16px", fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>
              Toggle the switch to start tracking your on-duty time.
            </div>
          )}

          {/* Active / Ended */}
          {!isIdle && (
            <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 }}>

              {/* Clock row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {[
                  { label: "Started",                  value: fmtTime(startedAt) },
                  { label: isActive ? "Now" : "Ended", value: fmtTime(isActive ? now : endedAt) },
                  { label: isActive ? "Elapsed" : "Duration", value: fmtElapsed(elapsed) },
                ].map(c => (
                  <div key={c.label} style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 10px" }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".4px", marginBottom: 4 }}>{c.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", fontFamily: "monospace" }}>{c.value}</div>
                  </div>
                ))}
              </div>

              {isEnded && (
                <div style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 5 }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  Counters frozen at session end
                </div>
              )}

              {/* HOS bars */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".6px" }}>HOS Remaining</div>
                {[
                  { label: "14h On-Duty Window", value: remainingOnDuty, max: 14, warn: 2, color: "#2563eb" },
                  { label: "11h Driving Limit",  value: remainingDriving, max: 11, warn: 1, color: "#059669" },
                ].map(r => {
                  const pct  = Math.min(100, (r.value / r.max) * 100);
                  const warn = !isEnded && r.value <= r.warn;
                  return (
                    <div key={r.label}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                        <span style={{ color: warn ? "#dc2626" : "#475569", fontWeight: 500 }}>{r.label}</span>
                        <span style={{ fontWeight: 700, color: warn ? "#dc2626" : "#0f172a", fontFamily: "monospace" }}>{fmtHours(r.value)}</span>
                      </div>
                      <div style={{ height: 5, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: isEnded ? "#e2e8f0" : warn ? "#dc2626" : r.color, borderRadius: 3, transition: "width .3s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer */}
          {isEnded && (
            <div style={{ padding: "10px 16px", borderTop: "1px solid #f1f5f9", background: "#f8fafc" }}>
              <button
                onClick={() => { resetDuty(); setOpen(false); }}
                style={{ width: "100%", padding: "8px", background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 12, fontWeight: 600, color: "#475569", cursor: "pointer" }}
              >
                Start New Session
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
