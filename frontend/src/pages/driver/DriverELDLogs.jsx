import { useState } from "react";
import DriverLayout from "../../components/driver/DriverLayout";

const DUTY_STATUSES = [
  { id: "driving",  label: "Driving",              color: "blue"   },
  { id: "on-duty",  label: "On Duty (Not Driving)", color: "amber"  },
  { id: "off-duty", label: "Off Duty",              color: "green"  },
  { id: "sleeper",  label: "Sleeper Berth",         color: "purple" },
];

const BADGE_MAP = { blue: "dlx-badge-blue", amber: "dlx-badge-amber", green: "dlx-badge-green", purple: "dlx-badge-slate" };

const TODAY_LOGS = [
  { id: 1, status: "off-duty", start: "00:00", end: "06:00", duration: "6h 00m", location: "Home — Mumbai, MH" },
  { id: 2, status: "on-duty",  start: "06:00", end: "06:30", duration: "30m",    location: "Mumbai Depot" },
  { id: 3, status: "driving",  start: "06:30", end: "10:00", duration: "3h 30m", location: "Mumbai → Pune" },
  { id: 4, status: "on-duty",  start: "10:00", end: "10:15", duration: "15m",    location: "Pune Pickup" },
  { id: 5, status: "driving",  start: "10:15", end: "13:45", duration: "3h 30m", location: "Pune → Nashik" },
  { id: 6, status: "on-duty",  start: "13:45", end: "14:00", duration: "15m",    location: "Nashik Dropoff" },
  { id: 7, status: "off-duty", start: "14:00", end: "14:30", duration: "30m",    location: "Rest Stop — Nashik" },
];

const HOS = [
  { label: "Driving Time",   used: "7h 00m", limit: "11h", remaining: "4h 00m", pct: 64  },
  { label: "On-Duty Window", used: "8h 00m", limit: "14h", remaining: "6h 00m", pct: 57  },
  { label: "70h Cycle",      used: "52h 30m",limit: "70h", remaining: "17h 30m",pct: 75  },
];

const BREAKDOWN = [
  { label: "Driving",   value: "7h 00m", color: "#2563eb" },
  { label: "On Duty",   value: "1h 00m", color: "#d97706" },
  { label: "Off Duty",  value: "6h 30m", color: "#059669" },
  { label: "Sleeper",   value: "0h 00m", color: "#7c3aed" },
];

export default function DriverELDLogs() {
  const [currentStatus, setCurrentStatus] = useState("off-duty");
  const [showModal, setShowModal]         = useState(false);

  const cfg = DUTY_STATUSES.find(s => s.id === currentStatus);

  return (
    <DriverLayout pageTitle="ELD Logs" subtitle="Track your Hours of Service and duty status">

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Current Status */}
        <div className="dlx-card dlx-card-pad">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 6 }}>Current Status</div>
              <span className={`dlx-badge ${BADGE_MAP[cfg.color]}`} style={{ fontSize: 13, padding: "5px 14px" }}>{cfg.label}</span>
            </div>
            <button className="dlx-btn dlx-btn-primary" onClick={() => setShowModal(true)}>Change Status</button>
          </div>
        </div>

        {/* HOS Summary */}
        <div className="dlx-card dlx-card-pad">
          <div className="dlx-section-title" style={{ marginBottom: 16 }}>Hours of Service</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {HOS.map(h => (
              <div key={h.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: "#0f172a" }}>{h.label}</span>
                  <span style={{ color: "#64748b" }}>{h.used} / {h.limit} · <strong style={{ color: "#0f172a" }}>{h.remaining} left</strong></span>
                </div>
                <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${h.pct}%`, background: h.pct > 80 ? "#dc2626" : "#2563eb", borderRadius: 3, transition: "width .3s" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="dlx-card dlx-card-pad">
          <div className="dlx-section-title" style={{ marginBottom: 16 }}>Daily Breakdown</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
            {BREAKDOWN.map(b => (
              <div key={b.label} style={{ background: "#f8fafc", borderRadius: 8, padding: "14px 12px", textAlign: "center" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: b.color, margin: "0 auto 8px" }} />
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0f172a" }}>{b.value}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{b.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="dlx-card dlx-card-pad">
          <div className="dlx-section-title" style={{ marginBottom: 16 }}>Today's Log Timeline</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {[...TODAY_LOGS, { id: 99, status: currentStatus, start: "14:30", end: "Now", duration: "Ongoing", location: "Current location" }].map((log, i) => {
              const s = DUTY_STATUSES.find(d => d.id === log.status);
              return (
                <div key={log.id} style={{ display: "flex", gap: 14, padding: "10px 0", borderBottom: i < TODAY_LOGS.length ? "1px solid #f1f5f9" : "none" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: log.id === 99 ? "#2563eb" : "#cbd5e1", flexShrink: 0 }} />
                    {i < TODAY_LOGS.length && <div style={{ width: 1, flex: 1, background: "#f1f5f9", marginTop: 4 }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span className={`dlx-badge ${BADGE_MAP[s?.color || "slate"]}`}>{s?.label}</span>
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>{log.start} – {log.end} · {log.duration}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>{log.location}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Status change modal */}
      {showModal && (
        <div className="dlx-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="dlx-modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="dlx-modal-header">
              <span className="dlx-modal-title">Change Duty Status</span>
              <button className="dlx-modal-close" onClick={() => setShowModal(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="dlx-modal-body" style={{ gap: 8 }}>
              {DUTY_STATUSES.map(s => (
                <button key={s.id} onClick={() => { setCurrentStatus(s.id); setShowModal(false); }}
                  className={`dlx-btn ${currentStatus === s.id ? "dlx-btn-primary" : "dlx-btn-secondary"}`}
                  style={{ width: "100%", justifyContent: "flex-start" }}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </DriverLayout>
  );
}
