import { useState } from "react";
import DriverLayout from "../../components/driver/DriverLayout";
import { getDispatches, acceptDispatch } from "../../utils/dispatchStore";

function getDriverProfile() {
  try { return JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}"); }
  catch { return {}; }
}

function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s/60)} min ago`;
  if (s < 86400) return `${Math.floor(s/3600)} hr ago`;
  return `${Math.floor(s/86400)} days ago`;
}

export default function DriverAvailableDispatches() {
  const [dispatches, setDispatches] = useState(() => getDispatches().filter(d => d.status === "open"));
  const [selected, setSelected]     = useState(null);
  const [search, setSearch]         = useState("");

  function handleAccept(id) {
    acceptDispatch(id, getDriverProfile());
    setDispatches(p => p.filter(d => d.id !== id));
    setSelected(null);
  }

  const filtered = dispatches.filter(d =>
    !search ||
    d.pickupLocation.toLowerCase().includes(search.toLowerCase()) ||
    d.dropoffLocation.toLowerCase().includes(search.toLowerCase()) ||
    d.cargoType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DriverLayout pageTitle="Available Dispatches" subtitle="Browse and accept tasks posted by your manager">

      {/* Filter */}
      <div className="dlx-filter-bar">
        <input className="dlx-search" placeholder="Search by location or cargo…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="dlx-empty">
          <div className="dlx-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <div className="dlx-empty-title">{dispatches.length === 0 ? "No Dispatches Available" : "No Results"}</div>
          <div className="dlx-empty-desc">
            {dispatches.length === 0
              ? "Your manager hasn't posted any tasks yet. Check back soon."
              : "Try a different search term."}
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="dlx-dispatch-grid">
        {filtered.map(d => (
          <div key={d.id} className="dlx-dispatch-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="dlx-dispatch-id">{d.id}</span>
              <span className="dlx-badge dlx-badge-blue">{d.vehicleTypeRequired}</span>
            </div>

            <div className="dlx-route-row">
              <div className="dlx-route-point">
                <div className="dlx-route-dot dlx-route-dot-pickup" />
                <div>
                  <div className="dlx-route-label">Pickup</div>
                  <div className="dlx-route-location">{d.pickupLocation}</div>
                  <div className="dlx-route-date">{d.pickupDate} {d.pickupTime}</div>
                </div>
              </div>
              <div className="dlx-route-connector" style={{ marginLeft: 3.5 }} />
              <div className="dlx-route-point">
                <div className="dlx-route-dot dlx-route-dot-dropoff" />
                <div>
                  <div className="dlx-route-label">Dropoff</div>
                  <div className="dlx-route-location">{d.dropoffLocation}</div>
                  <div className="dlx-route-date">By {d.expectedDeliveryDate}</div>
                </div>
              </div>
            </div>

            <div className="dlx-dispatch-meta">
              <div className="dlx-meta-item"><div className="dlx-meta-label">Cargo</div><div className="dlx-meta-value">{d.cargoType}</div></div>
              <div className="dlx-meta-item"><div className="dlx-meta-label">Weight</div><div className="dlx-meta-value">{d.cargoWeight}</div></div>
              <div className="dlx-meta-item"><div className="dlx-meta-label">Exp.</div><div className="dlx-meta-value">{d.minimumExperience}</div></div>
            </div>

            <div className="dlx-dispatch-footer">
              <span className="dlx-dispatch-posted">{d.companyName} · {timeAgo(d.postedAt)}</span>
              <div className="dlx-dispatch-actions">
                <button className="dlx-btn dlx-btn-secondary" onClick={() => setSelected(d)}>Details</button>
                <button className="dlx-btn dlx-btn-primary" onClick={() => handleAccept(d.id)}>Accept</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selected && (
        <div className="dlx-modal-overlay" onClick={() => setSelected(null)}>
          <div className="dlx-modal" onClick={e => e.stopPropagation()}>
            <div className="dlx-modal-header">
              <span className="dlx-modal-title">Dispatch — {selected.id}</span>
              <button className="dlx-modal-close" onClick={() => setSelected(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="dlx-modal-body">
              {[
                ["Company",          selected.companyName],
                ["Pickup",           `${selected.pickupLocation} · ${selected.pickupDate} ${selected.pickupTime}`],
                ["Dropoff",          `${selected.dropoffLocation} · by ${selected.expectedDeliveryDate}`],
                ["Cargo",            `${selected.cargoType} · ${selected.cargoWeight}`],
                ["Vehicle Required", selected.vehicleTypeRequired],
                ["Min. Experience",  selected.minimumExperience],
                ["Licence Required", selected.licenseTypeRequired],
                ["ELD Required",     selected.eldRequired ? "Yes" : "No"],
                ...(selected.specialInstructions ? [["Instructions", selected.specialInstructions]] : []),
              ].map(([label, value]) => (
                <div key={label} className="dlx-detail-row">
                  <span className="dlx-detail-label">{label}</span>
                  <span className="dlx-detail-value">{value}</span>
                </div>
              ))}
            </div>
            <div className="dlx-modal-footer">
              <button className="dlx-btn dlx-btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
              <button className="dlx-btn dlx-btn-primary" onClick={() => handleAccept(selected.id)}>Accept Dispatch</button>
            </div>
          </div>
        </div>
      )}
    </DriverLayout>
  );
}
