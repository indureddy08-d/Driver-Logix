import { useEffect, useRef, useState } from "react";
import TripPreviewModal from "./TripPreviewModal";

function timeAgo(ts) {
  if (!ts) return "";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

export default function HistoryButton({ trips, onLoad, onClear, onRemove }) {
  const [open, setOpen]       = useState(false);
  const [preview, setPreview] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (preview) return;
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [preview]);

  if (!trips?.length) return null;

  function handleCardClick(trip) { setPreview(trip); }
  function handleModalLoad(trip) { onLoad(trip); setPreview(null); setOpen(false); }
  function handleModalClose()    { setPreview(null); }

  return (
    <>
      <div ref={ref} style={{ position: "relative" }}>

        {/* Trigger button */}
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            display: "flex", alignItems: "center", gap: 7,
            padding: "7px 12px",
            background: open ? "#f1f5f9" : "#fff",
            border: "1.5px solid #e2e8f0",
            borderRadius: 8, cursor: "pointer",
            transition: "all .15s", fontFamily: "inherit",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Trip History</span>
          <span style={{
            fontSize: 11, fontWeight: 700, minWidth: 18, height: 18,
            background: "#2563eb", color: "#fff", borderRadius: 20,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            padding: "0 5px",
          }}>
            {trips.length}
          </span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {/* Dropdown */}
        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 8px)", right: 0,
            width: 320, background: "#fff",
            border: "1.5px solid #e2e8f0", borderRadius: 12,
            boxShadow: "0 8px 32px rgba(0,0,0,.12)",
            zIndex: 500, overflow: "hidden",
          }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>Recent Trips</div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>Click a trip to re-plan it</div>
              </div>
              <button
                onClick={() => { onClear(); setOpen(false); }}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#94a3b8", padding: "4px 8px", borderRadius: 6, transition: "color .15s" }}
                onMouseEnter={e => e.target.style.color = "#dc2626"}
                onMouseLeave={e => e.target.style.color = "#94a3b8"}
              >
                Clear all
              </button>
            </div>

            {/* Trip list */}
            <div style={{ maxHeight: 320, overflowY: "auto" }}>
              {trips.map((trip, i) => (
                <button
                  key={trip.savedAt || i}
                  onClick={() => handleCardClick(trip)}
                  style={{
                    width: "100%", textAlign: "left", background: "none",
                    border: "none", borderBottom: "1px solid #f8fafc",
                    padding: "12px 16px", cursor: "pointer",
                    transition: "background .12s", fontFamily: "inherit",
                    display: "flex", flexDirection: "column", gap: 4,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                      {trip.form?.pickup_location || "—"} → {trip.form?.dropoff_location || "—"}
                    </span>
                    <span style={{ fontSize: 10, color: "#94a3b8", flexShrink: 0, marginLeft: 8 }}>
                      {timeAgo(trip.savedAt)}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    via {trip.form?.current_location || "—"} · {trip.form?.current_cycle_used_hours || "0"}h cycle used
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Preview modal */}
      {preview && (
        <TripPreviewModal
          trip={preview}
          onLoad={handleModalLoad}
          onRemove={(id) => {
            onRemove(id);
            setPreview(null);
            if (trips.length === 1) setOpen(false);
          }}
          onClose={handleModalClose}
        />
      )}
    </>
  );
}
