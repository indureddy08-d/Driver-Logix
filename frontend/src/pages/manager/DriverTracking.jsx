import { useState } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import { getAcceptedTrips, updateDispatch } from "../../utils/dispatchStore";
import LocationAutocomplete from "../../components/LocationAutocomplete";

const STATUS_COLOR = {
  "In Transit":      "dlx-badge-green",
  "Accepted":        "dlx-badge-blue",
  "Loading":         "dlx-badge-amber",
  "On Break":        "dlx-badge-slate",
  "Going to Pickup": "dlx-badge-blue",
  "Delivered":       "dlx-badge-green",
};

export default function DriverTracking() {
  const [search, setSearch]           = useState("");
  const [selected, setSelected]       = useState(null);
  const [trips, setTrips]             = useState(() => getAcceptedTrips());
  const [notes, setNotes]             = useState({});
  const [editingNote, setEditingNote] = useState(false);
  const [noteText, setNoteText]       = useState("");
  const [editingLoc, setEditingLoc]   = useState(false);
  const [editPickup, setEditPickup]   = useState("");
  const [editDropoff, setEditDropoff] = useState("");
  const [locSaved, setLocSaved]       = useState(false);

  // Read only real accepted trips from the store
  const allTrips = trips;

  const filtered = allTrips.filter(t =>
    !search ||
    t.pickupLocation?.toLowerCase().includes(search.toLowerCase()) ||
    t.dropoffLocation?.toLowerCase().includes(search.toLowerCase()) ||
    t.id?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: "Accepted Trips",  value: allTrips.length,                                          color: "blue"   },
    { label: "In Progress",     value: allTrips.filter(t => t.tripStatus === "in_progress").length, color: "green"  },
    { label: "Completed",       value: allTrips.filter(t => t.tripStatus === "completed").length,   color: "purple" },
    { label: "Cargo Types",     value: [...new Set(allTrips.map(t => t.cargoType))].length,         color: "amber"  },
  ];

  if (allTrips.length === 0) {
    return (
      <ManagerLayout pageTitle="Driver Tracking" subtitle="Monitor accepted dispatches and driver activity">
        <div className="dlx-empty">
          <div className="dlx-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
              <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
            </svg>
          </div>
          <div className="dlx-empty-title">No Active Drivers</div>
          <div className="dlx-empty-desc">
            No drivers have accepted any dispatches yet. Post a dispatch from the Dispatch Board and wait for a driver to accept it.
          </div>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout pageTitle="Driver Tracking" subtitle="Monitor accepted dispatches and driver activity">

      {/* Stats */}
      <div className="dlx-stats-grid">
        {stats.map(s => (
          <div key={s.label} className="dlx-stat-card">
            <div className={`dlx-stat-icon dlx-stat-icon-${s.color}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
                <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            </div>
            <div className="dlx-stat-body">
              <div className="dlx-stat-value">{s.value}</div>
              <div className="dlx-stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="dlx-filter-bar">
        <input className="dlx-search" placeholder="Search by location or dispatch ID…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="dlx-table-card">
        <div className="dlx-table-head" style={{ gridTemplateColumns: "1fr 1.8fr 1fr 1fr 1fr 1fr 0.8fr" }}>
          <span>Dispatch ID</span>
          <span>Route</span>
          <span>Driver</span>
          <span>Cargo</span>
          <span>Vehicle</span>
          <span>Status</span>
          <span>Action</span>
        </div>
        {filtered.length === 0 ? (
          <div className="dlx-table-empty">No results match your search.</div>
        ) : filtered.map(t => (
          <div key={t.id} className="dlx-table-row" style={{ gridTemplateColumns: "1fr 1.8fr 1fr 1fr 1fr 1fr 0.8fr" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8" }}>{t.id}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
              {t.pickupLocation} → {t.dropoffLocation}
            </span>
            <span style={{ fontSize: 12, color: "#475569" }}>{t.driverName || <span style={{ color: "#94a3b8" }}>—</span>}</span>
            <span style={{ fontSize: 12, color: "#475569" }}>{t.cargoType}</span>
            <span style={{ fontSize: 12, color: "#475569" }}>{t.vehicleTypeRequired}</span>
            <span className={`dlx-badge ${t.tripStatus === "completed" ? "dlx-badge-green" : "dlx-badge-blue"}`}>
              {t.tripStatus === "completed" ? "Completed" : "In Progress"}
            </span>
            <button className="dlx-btn dlx-btn-secondary" style={{ padding: "5px 10px", fontSize: 11 }}
              onClick={() => { setSelected(t); setNoteText(notes[t.id] || ""); setEditingNote(false); setEditingLoc(false); setLocSaved(false); }}>
              Details
            </button>
          </div>
        ))}
      </div>

      {/* Details modal */}
      {selected && (
        <div className="dlx-modal-overlay" onClick={() => setSelected(null)}>
          <div className="dt-modal" onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div className="dt-modal-header">
              <div className="dt-modal-header-left">
                <span className="dt-modal-id">{selected.id}</span>
                <span className={`dlx-badge ${selected.tripStatus === "completed" ? "dlx-badge-green" : "dlx-badge-blue"}`}>
                  {selected.tripStatus === "completed" ? "Completed" : "In Progress"}
                </span>
              </div>
              <button className="dlx-modal-close" onClick={() => setSelected(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Two-column body */}
            <div className="dt-modal-body">

              {/* LEFT — Task Details */}
              <div className="dt-panel">
                <div className="dt-panel-heading">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
                    <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                  </svg>
                  Task Details
                </div>

                <div className="dt-info-block">
                  <div className="dt-info-label">Company</div>
                  <div className="dt-info-value">{selected.companyName}</div>
                </div>

                <div className="dt-route-box">
                  <div className="dt-route-stop">
                    <div className="dt-route-dot dt-dot-blue" />
                    <div>
                      <div className="dt-info-label">Pickup</div>
                      <div className="dt-info-value">{selected.pickupLocation}</div>
                      <div className="dt-info-sub">{selected.pickupDate} · {selected.pickupTime}</div>
                    </div>
                  </div>
                  <div className="dt-route-line" />
                  <div className="dt-route-stop">
                    <div className="dt-route-dot dt-dot-green" />
                    <div>
                      <div className="dt-info-label">Dropoff</div>
                      <div className="dt-info-value">{selected.dropoffLocation}</div>
                      <div className="dt-info-sub">By {selected.expectedDeliveryDate}</div>
                    </div>
                  </div>
                </div>

                <div className="dt-grid-2">
                  <div className="dt-info-block">
                    <div className="dt-info-label">Cargo Type</div>
                    <div className="dt-info-value">{selected.cargoType}</div>
                  </div>
                  <div className="dt-info-block">
                    <div className="dt-info-label">Weight</div>
                    <div className="dt-info-value">{selected.cargoWeight}</div>
                  </div>
                  <div className="dt-info-block">
                    <div className="dt-info-label">Vehicle Required</div>
                    <div className="dt-info-value">{selected.vehicleTypeRequired}</div>
                  </div>
                  <div className="dt-info-block">
                    <div className="dt-info-label">Licence Required</div>
                    <div className="dt-info-value">{selected.licenseTypeRequired}</div>
                  </div>
                  <div className="dt-info-block">
                    <div className="dt-info-label">Min. Experience</div>
                    <div className="dt-info-value">{selected.minimumExperience}</div>
                  </div>
                  <div className="dt-info-block">
                    <div className="dt-info-label">ELD Required</div>
                    <div className="dt-info-value">{selected.eldRequired ? "Yes" : "No"}</div>
                  </div>
                </div>

                {/* Edit Locations */}
                <div className="dt-notes-box">
                  <div className="dt-notes-header">
                    <span className="dt-info-label" style={{ marginBottom: 0 }}>Fix Location Spelling</span>
                    {!editingLoc && (
                      <button className="dt-notes-edit-btn" onClick={() => {
                        setEditPickup(selected.pickupLocation);
                        setEditDropoff(selected.dropoffLocation);
                        setEditingLoc(true);
                        setLocSaved(false);
                      }}>Edit</button>
                    )}
                  </div>
                  {editingLoc ? (
                    <>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                        <div>
                          <div className="dt-info-label" style={{ marginBottom: 4 }}>Pickup Location</div>
                          <LocationAutocomplete
                            name="pickup" value={editPickup}
                            onChange={e => setEditPickup(e.target.value)}
                            placeholder="e.g. Pune, Maharashtra"
                            className="dlx-input"
                          />
                        </div>
                        <div>
                          <div className="dt-info-label" style={{ marginBottom: 4 }}>Dropoff Location</div>
                          <LocationAutocomplete
                            name="dropoff" value={editDropoff}
                            onChange={e => setEditDropoff(e.target.value)}
                            placeholder="e.g. Bengaluru, Karnataka"
                            className="dlx-input"
                          />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button className="dlx-btn dlx-btn-secondary" onClick={() => setEditingLoc(false)}>Cancel</button>
                        <button className="dlx-btn dlx-btn-primary" onClick={() => {
                          updateDispatch(selected.id, {
                            pickupLocation: editPickup.trim(),
                            dropoffLocation: editDropoff.trim(),
                          });
                          const updated = { ...selected, pickupLocation: editPickup.trim(), dropoffLocation: editDropoff.trim() };
                          setSelected(updated);
                          setTrips(getAcceptedTrips());
                          setEditingLoc(false);
                          setLocSaved(true);
                        }}>Save Locations</button>
                      </div>
                    </>
                  ) : (
                    <p className="dt-notes-text">
                      {locSaved
                        ? <span style={{ color: "#059669", fontWeight: 600 }}>Locations updated. Driver can now re-plan the trip.</span>
                        : "If the driver reports a location error, fix the spelling here."}
                    </p>
                  )}
                </div>

                {/* Manager Notes */}
                <div className="dt-notes-box">
                  <div className="dt-notes-header">
                    <span className="dt-info-label" style={{ marginBottom: 0 }}>Manager Notes</span>
                    {!editingNote && (
                      <button className="dt-notes-edit-btn" onClick={() => setEditingNote(true)}>Edit</button>
                    )}
                  </div>
                  {editingNote ? (
                    <>
                      <textarea className="dlx-textarea" value={noteText}
                        onChange={e => setNoteText(e.target.value)}
                        placeholder="Add notes about this dispatch…"
                        style={{ minHeight: 60, marginTop: 8 }} />
                      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                        <button className="dlx-btn dlx-btn-secondary" onClick={() => setEditingNote(false)}>Cancel</button>
                        <button className="dlx-btn dlx-btn-primary" onClick={() => {
                          setNotes(p => ({ ...p, [selected.id]: noteText }));
                          setEditingNote(false);
                        }}>Save</button>
                      </div>
                    </>
                  ) : (
                    <p className="dt-notes-text">{notes[selected.id] || "No notes added yet."}</p>
                  )}
                </div>
              </div>

              {/* RIGHT — Driver Details */}
              <div className="dt-panel dt-panel-driver">
                <div className="dt-panel-heading">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                  Driver Details
                </div>

                {selected.driverName ? (
                  <>
                    {/* Avatar + name */}
                    <div className="dt-driver-avatar-row">
                      <div className="dt-driver-avatar">
                        {selected.driverName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="dt-driver-name">{selected.driverName}</div>
                        <span className="dlx-badge dlx-badge-green" style={{ marginTop: 4 }}>Accepted</span>
                      </div>
                    </div>

                    <div className="dt-divider" />

                    {/* Contact */}
                    <div className="dt-panel-sub-heading">Contact</div>
                    <div className="dt-contact-list">
                      {selected.driverMobile && (
                        <div className="dt-contact-item">
                          <div className="dt-contact-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                            </svg>
                          </div>
                          <div>
                            <div className="dt-info-label">Mobile</div>
                            <div className="dt-info-value">{selected.driverMobile}</div>
                          </div>
                        </div>
                      )}
                      {selected.driverEmail && (
                        <div className="dt-contact-item">
                          <div className="dt-contact-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                            </svg>
                          </div>
                          <div>
                            <div className="dt-info-label">Email</div>
                            <div className="dt-info-value">{selected.driverEmail}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="dt-divider" />

                    {/* Qualifications */}
                    <div className="dt-panel-sub-heading">Qualifications</div>
                    <div className="dt-grid-2">
                      {selected.driverLicense && (
                        <div className="dt-info-block">
                          <div className="dt-info-label">Licence No.</div>
                          <div className="dt-info-value">{selected.driverLicense}</div>
                        </div>
                      )}
                      {selected.driverExp && (
                        <div className="dt-info-block">
                          <div className="dt-info-label">Experience</div>
                          <div className="dt-info-value">{selected.driverExp} yrs</div>
                        </div>
                      )}
                      {selected.driverVehicle && (
                        <div className="dt-info-block" style={{ gridColumn: "1 / -1" }}>
                          <div className="dt-info-label">Vehicle Type</div>
                          <div className="dt-info-value">{selected.driverVehicle}</div>
                        </div>
                      )}
                    </div>

                    <div className="dt-divider" />

                    <div className="dt-info-block">
                      <div className="dt-info-label">Accepted At</div>
                      <div className="dt-info-value">
                        {new Date(selected.acceptedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="dt-no-driver">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    <p>No driver profile info available.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="dt-modal-footer">
              <button className="dlx-btn dlx-btn-secondary" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </ManagerLayout>
  );
}
