// DriverDutyTracker.jsx — /driver/duty-tracker
import { useState, useEffect, useCallback, useRef } from "react";
import DriverLayout from "../../components/driver/DriverLayout";

const BASE_URL = "http://127.0.0.1:8000/api";

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_META = {
  DRIVING:              { label: "Driving",           color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  ON_DUTY_NOT_DRIVING:  { label: "On Duty",           color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  OFF_DUTY:             { label: "Off Duty / Break",  color: "#059669", bg: "#f0fdf4", border: "#bbf7d0" },
  SLEEPER_BERTH:        { label: "Resting",           color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
};

// ── Action buttons config ─────────────────────────────────────────────────────
const ACTIONS = [
  {
    id: "work",
    label: "Start Work",
    sublabel: "On duty, not driving",
    status: "ON_DUTY_NOT_DRIVING",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
      </svg>
    ),
  },
  {
    id: "drive",
    label: "Start Driving",
    sublabel: "Begin driving now",
    status: "DRIVING",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
        <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
  },
  {
    id: "break",
    label: "Take Break",
    sublabel: "Short off-duty break",
    status: "OFF_DUTY",
    color: "#059669",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
        <line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
      </svg>
    ),
  },
  {
    id: "rest",
    label: "Start Rest",
    sublabel: "Sleeper berth / sleep",
    status: "SLEEPER_BERTH",
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#ddd6fe",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    id: "end",
    label: "End Duty",
    sublabel: "Finish work for today",
    status: "OFF_DUTY",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
    ),
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function getDriverEmail() {
  try { return JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}").email || ""; }
  catch { return ""; }
}

function getDriverName() {
  try { return JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}").full_name || "Driver"; }
  catch { return "Driver"; }
}

function fmtHours(h) {
  if (!h && h !== 0) return "0h 0m";
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs}h ${mins}m`;
}

function nowISO() { return new Date().toISOString(); }

async function getGPSLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) { resolve(""); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(`${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`),
      () => resolve(""),
      { enableHighAccuracy: true, timeout: 5000 }
    );
  });
}

// ── Elapsed timer ─────────────────────────────────────────────────────────────
function useElapsed(startISO) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!startISO) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - new Date(startISO)) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startISO]);
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DriverDutyTracker() {
  const email = getDriverEmail();
  const name  = getDriverName();

  // Active log stored in localStorage so it survives page refresh
  const [activeLog, setActiveLog]   = useState(() => {
    try { return JSON.parse(localStorage.getItem("dlx_active_duty_log") || "null"); }
    catch { return null; }
  });

  const [todaySummary, setTodaySummary] = useState({ driving: 0, on_duty: 0, off_duty: 0, sleeper: 0 });
  const [cycleRemaining, setCycleRemaining] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [toast, setToast]       = useState(null); // { msg, type }
  const toastTimer = useRef(null);

  const elapsed = useElapsed(activeLog?.start_time);

  // ── Show toast ──────────────────────────────────────────────────────────────
  function showToast(msg, type = "success") {
    setToast({ msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }

  // ── Persist active log to localStorage ─────────────────────────────────────
  function saveActive(log) {
    setActiveLog(log);
    if (log) localStorage.setItem("dlx_active_duty_log", JSON.stringify(log));
    else localStorage.removeItem("dlx_active_duty_log");
  }

  // ── Fetch today's summary from backend ─────────────────────────────────────
  const fetchSummary = useCallback(async () => {
    if (!email) return;
    try {
      const [logsRes, cycleRes] = await Promise.all([
        fetch(`${BASE_URL}/duty-logs/?driver_email=${encodeURIComponent(email)}&days=1`),
        fetch(`${BASE_URL}/duty-logs/cycle-summary/?driver_email=${encodeURIComponent(email)}`),
      ]);
      const logsData  = await logsRes.json();
      const cycleData = await cycleRes.json();

      // Sum today's hours by status
      const summary = { driving: 0, on_duty: 0, off_duty: 0, sleeper: 0 };
      for (const log of logsData.results || []) {
        const h = log.duration_hours || 0;
        if (log.status === "DRIVING")             summary.driving  += h;
        if (log.status === "ON_DUTY_NOT_DRIVING") summary.on_duty  += h;
        if (log.status === "OFF_DUTY")            summary.off_duty += h;
        if (log.status === "SLEEPER_BERTH")       summary.sleeper  += h;
      }
      setTodaySummary(summary);
      setCycleRemaining(cycleData.cycle_hours_remaining ?? null);
    } catch { /* silent */ }
  }, [email]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  // ── Handle action tap ───────────────────────────────────────────────────────
  async function handleAction(action) {
    if (!email) { showToast("Driver profile not found.", "error"); return; }
    if (loading) return;
    setLoading(true);

    try {
      const now      = nowISO();
      const location = await getGPSLocation();

      // 1. Close the previous active log if one exists
      if (activeLog?.id) {
        await fetch(`${BASE_URL}/duty-logs/${activeLog.id}/close/`, { method: "PATCH" });
      }

      // 2. If "End Duty" — just close, don't open a new log
      if (action.id === "end") {
        saveActive(null);
        showToast("Duty ended. Have a safe rest!", "success");
        await fetchSummary();
        setLoading(false);
        return;
      }

      // 3. Create new duty log — end_time is set 1 second ahead as a placeholder;
      //    it will be updated when the driver taps the next action.
      //    We use a far-future end_time so duration_hours is always positive.
      const farFuture = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const res = await fetch(`${BASE_URL}/duty-logs/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driver_email: email,
          status:       action.status,
          start_time:   now,
          end_time:     farFuture,
          location,
          remarks:      `One-tap: ${action.label}`,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.detail || "Failed to save duty log.");
      }

      const newLog = await res.json();
      saveActive({ id: newLog.id, status: action.status, start_time: now, label: action.label });
      showToast(`${action.label} started.`, "success");
      await fetchSummary();
    } catch (err) {
      showToast(err.message || "Something went wrong.", "error");
    } finally {
      setLoading(false);
    }
  }

  const activeMeta = activeLog ? STATUS_META[activeLog.status] : null;

  // ── No email guard ──────────────────────────────────────────────────────────
  if (!email) {
    return (
      <DriverLayout pageTitle="Duty Tracker" subtitle="One-tap duty status tracking">
        <div className="dlx-empty">
          <div className="dlx-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div className="dlx-empty-title">Profile Not Found</div>
          <div className="dlx-empty-desc">Please complete your driver profile to use the duty tracker.</div>
        </div>
      </DriverLayout>
    );
  }

  return (
    <DriverLayout pageTitle="Duty Tracker" subtitle="Tap a button to update your duty status">

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
          zIndex: 9999, padding: "12px 24px", borderRadius: 10, fontSize: 14, fontWeight: 600,
          background: toast.type === "success" ? "#059669" : "#dc2626",
          color: "#fff", boxShadow: "0 4px 20px rgba(0,0,0,.2)",
          whiteSpace: "nowrap",
        }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: 600, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* ── Current status card ── */}
        <div className="dlx-card dlx-card-pad" style={{
          background: activeMeta ? activeMeta.bg : "#f8fafc",
          border: `2px solid ${activeMeta ? activeMeta.border : "#e2e8f0"}`,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>
            Hello, {name.split(" ")[0]} 👋
          </div>

          {activeLog ? (
            <>
              <div style={{ fontSize: 13, fontWeight: 600, color: activeMeta.color, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4 }}>
                Current Status
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: activeMeta.color, letterSpacing: "-.5px", marginBottom: 4 }}>
                {activeMeta.label}
              </div>
              <div style={{ fontSize: 36, fontWeight: 800, color: activeMeta.color, fontVariantNumeric: "tabular-nums", letterSpacing: "-.5px" }}>
                {elapsed}
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                Started at {new Date(activeLog.start_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#94a3b8", marginBottom: 4 }}>No Active Status</div>
              <div style={{ fontSize: 13, color: "#94a3b8" }}>Tap a button below to start tracking</div>
            </>
          )}
        </div>

        {/* ── Action buttons ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {ACTIONS.map(action => {
            const isActive = activeLog?.status === action.status && action.id !== "end";
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                disabled={loading}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  gap: 10, padding: "24px 16px",
                  background: isActive ? action.bg : "#fff",
                  border: `2px solid ${isActive ? action.color : "#e2e8f0"}`,
                  borderRadius: 14, cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? .6 : 1,
                  transition: "border-color .15s, background .15s, transform .1s",
                  boxShadow: isActive ? `0 0 0 3px ${action.color}22` : "0 1px 3px rgba(0,0,0,.06)",
                  gridColumn: action.id === "end" ? "1 / -1" : "auto",
                }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.background = action.bg; }}}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#fff"; }}}
              >
                <span style={{ color: isActive ? action.color : "#64748b" }}>{action.icon}</span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: isActive ? action.color : "#0f172a" }}>
                    {action.label}
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{action.sublabel}</div>
                </div>
                {isActive && (
                  <span style={{ fontSize: 10, fontWeight: 700, color: action.color, background: action.bg, border: `1px solid ${action.border}`, borderRadius: 20, padding: "2px 10px", letterSpacing: ".3px" }}>
                    ACTIVE
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Today's summary ── */}
        <div className="dlx-card dlx-card-pad">
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>Today's Summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            {[
              { label: "Driving",      value: fmtHours(todaySummary.driving),  color: "#2563eb", bg: "#eff6ff" },
              { label: "On Duty",      value: fmtHours(todaySummary.on_duty),  color: "#d97706", bg: "#fffbeb" },
              { label: "Break / Rest", value: fmtHours(todaySummary.off_duty + todaySummary.sleeper), color: "#059669", bg: "#f0fdf4" },
              {
                label: "Cycle Left",
                value: cycleRemaining !== null ? fmtHours(cycleRemaining) : "—",
                color: cycleRemaining !== null && cycleRemaining < 10 ? "#dc2626" : "#7c3aed",
                bg:    cycleRemaining !== null && cycleRemaining < 10 ? "#fef2f2" : "#f5f3ff",
              },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: "14px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color, letterSpacing: "-.3px" }}>{s.value}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 3, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── HOS reminder ── */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px", fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
          <strong style={{ color: "#0f172a" }}>HOS Reminder:</strong> Max 11h driving · Max 14h on-duty · 10h rest required after shift · 70h limit per 8 days
        </div>

      </div>
    </DriverLayout>
  );
}
