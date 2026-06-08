// DriverMyTrips.jsx — /driver/my-trips
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import DriverLayout from "../../components/driver/DriverLayout";
import { getAcceptedTrips, saveTripPlanInputs, getTripPlanInputs } from "../../utils/dispatchStore";
import LocationAutocomplete from "../../components/LocationAutocomplete";

function getDriverProfile() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}");
    return {
      name:    p.full_name        || "Driver",
      carrier: p.company_name     || "",
      office:  p.current_location || "",
      vehicle: p.vehicle_type     || "",
    };
  } catch { return { name: "Driver", carrier: "", office: "", vehicle: "" }; }
}

// ── Reverse geocode [lat, lng] → city-level place name using Nominatim
// Always resolves to city/town/district level — never a suburb or area name.
async function reverseGeocode(lat, lng) {
  try {
    // zoom=18 gives the most precise address; we then extract city from address fields
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en&zoom=18`,
      { headers: { "User-Agent": "DriveLogixAI/1.0" } }
    );
    const data = await res.json();
    const a = data.address || {};

    // city_district / suburb are too granular — always resolve to city level
    const city  = a.city || a.town || a.municipality || a.district || a.county || "";
    const state = a.state || "";

    if (city && state) return `${city}, ${state}`;
    if (city)          return city;
    return "";
  } catch { return ""; }
}

// Format GPS coords as a string the backend can detect and use directly
// Format: "12.345678,77.123456" (lat,lng with 6 decimal places)
function formatGpsCoords(lat, lng) {
  return `${lat.toFixed(6)},${lng.toFixed(6)}`;
}

// ── Map Picker Modal ──────────────────────────────────────────────────────────
function MapPickerModal({ onConfirm, onClose, initialLocation }) {
  const mapRef    = useRef(null);
  const leafletRef = useRef(null);
  const markerRef  = useRef(null);
  const [pickedName, setPickedName] = useState(initialLocation || "");
  const [loading, setLoading]       = useState(false);
  const [coords, setCoords]         = useState(null);

  useEffect(() => {
    // Dynamically load Leaflet CSS + JS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    function initMap() {
      // Guard: ensure the map container is in the DOM and Leaflet is loaded
      if (!mapRef.current || leafletRef.current || !window.L) return;
      const L = window.L;
      const map = L.map(mapRef.current, { zoomControl: true }).setView([20.5937, 78.9629], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "\u00a9 OpenStreetMap contributors",
      }).addTo(map);

      const marker = L.marker([20.5937, 78.9629], { draggable: true }).addTo(map);
      markerRef.current = marker;
      leafletRef.current = map;

      async function onMove(latlng) {
        setLoading(true);
        setCoords(latlng);
        const name = await reverseGeocode(latlng.lat, latlng.lng);
        setPickedName(name);
        setLoading(false);
      }

      map.on("click", async (e) => {
        marker.setLatLng(e.latlng);
        await onMove(e.latlng);
      });
      marker.on("dragend", async () => {
        await onMove(marker.getLatLng());
      });
    }

    if (window.L) {
      // Leaflet already loaded — defer one tick so the DOM div is painted
      setTimeout(initMap, 0);
    } else {
      // Load Leaflet script then init
      const existing = document.getElementById("leaflet-js");
      if (existing) {
        existing.addEventListener("load", initMap);
      } else {
        const script = document.createElement("script");
        script.id = "leaflet-js";
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = () => setTimeout(initMap, 0);
        document.head.appendChild(script);
      }
    }

    return () => {
      if (leafletRef.current) {
        leafletRef.current.remove();
        leafletRef.current = null;
      }
    };
  }, []);

  // Try to center map on GPS location
  function handleGPS() {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const latlng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (leafletRef.current && markerRef.current) {
        leafletRef.current.setView([latlng.lat, latlng.lng], 14);
        markerRef.current.setLatLng([latlng.lat, latlng.lng]);
      }
      setCoords(latlng);
      const name = await reverseGeocode(latlng.lat, latlng.lng);
      setPickedName(name);
      setLoading(false);
    }, () => setLoading(false));
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
      onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 14, width: "100%", maxWidth: 560, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.25)" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>Pick Location on Map</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Click anywhere on the map or drag the pin</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: 20, lineHeight: 1 }}>×</button>
        </div>

        {/* GPS button */}
        <div style={{ padding: "10px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={handleGPS} className="dlx-btn dlx-btn-secondary" style={{ fontSize: 12, padding: "6px 14px", display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
            </svg>
            Use My GPS Location
          </button>
          {loading && <span style={{ fontSize: 12, color: "#64748b" }}>Detecting location…</span>}
          {pickedName && !loading && (
            <span style={{ fontSize: 12, color: "#059669", fontWeight: 600 }}>📍 {pickedName}</span>
          )}
        </div>

        {/* Map */}
        <div ref={mapRef} style={{ height: 320, width: "100%" }} />

        {/* Footer */}
        <div style={{ padding: "12px 20px", borderTop: "1px solid #e2e8f0", display: "flex", gap: 10, justifyContent: "flex-end", background: "#f8fafc" }}>
          <button className="dlx-btn dlx-btn-secondary" onClick={onClose}>Cancel</button>
          <button className="dlx-btn dlx-btn-primary"
            disabled={!pickedName || !coords}
            onClick={() => coords && onConfirm({ name: pickedName, coords: formatGpsCoords(coords.lat, coords.lng) })}>
            Use This Location
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Fetch driver email from localStorage
function getDriverEmail() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}");
    return p.email || "";
  } catch { return ""; }
}

// ── Plan Trip Modal ───────────────────────────────────────────────────────────
function PlanTripModal({ trip, onClose, onConfirm }) {
  const saved = getTripPlanInputs(trip.id) || {};
  const [currentLocation, setCurrentLocation] = useState(saved.currentLocation || "");
  const [currentCoords, setCurrentCoords]     = useState(saved.currentCoords || null);
  const [coDriver, setCoDriver]               = useState(saved.coDriver || "");
  const [error, setError]                     = useState("");
  const [gpsLoading, setGpsLoading]           = useState(false);
  const [showMapPicker, setShowMapPicker]     = useState(false);

  // ── Cycle summary from backend
  const [cycle, setCycle]           = useState(null);  // null = loading
  const [cycleError, setCycleError] = useState("");

  useEffect(() => {
    const email = getDriverEmail();
    if (!email) {
      setCycleError("Driver profile not found. Cannot fetch cycle hours.");
      setCycle({ total_cycle_hours_used: 0, cycle_hours_remaining: 70, cycle_limit: 70, can_plan_trip: true });
      return;
    }
    fetch(`http://127.0.0.1:8000/api/duty-logs/cycle-summary/?driver_email=${encodeURIComponent(email)}`)
      .then(r => r.json())
      .then(data => setCycle(data))
      .catch(() => {
        setCycleError("Could not load cycle hours. Using 0h as default.");
        setCycle({ total_cycle_hours_used: 0, cycle_hours_remaining: 70, cycle_limit: 70, can_plan_trip: true });
      });
  }, []);

  const cycleLoading   = cycle === null;
  const cycleExhausted = cycle && cycle.cycle_hours_remaining <= 0;
  const noLogs         = cycle && !cycle.has_recent_logs;
  const cannotPlan     = cycleLoading || cycleExhausted || noLogs;

  // ── GPS
  function handleGPS() {
    if (!navigator.geolocation) { setError("GPS not supported on this device."); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const coords = formatGpsCoords(lat, lng);
        setCurrentCoords(coords);
        const name = await reverseGeocode(lat, lng);
        setCurrentLocation(name || coords);
        setError("");
        setGpsLoading(false);
      },
      () => { setError("GPS access denied. Please allow location access or type manually."); setGpsLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleManualInput(val) {
    setCurrentLocation(val);
    setCurrentCoords(null);
    setError("");
  }

  function handleConfirm() {
    if (!currentLocation.trim()) { setError("Current location is required."); return; }
    if (cannotPlan) return;
    const locationToSend = currentCoords || currentLocation.trim();
    const cycleHours = cycle ? cycle.total_cycle_hours_used : 0;
    onConfirm({ currentLocation: currentLocation.trim(), currentCoords, locationToSend, coDriver: coDriver.trim(), cycleHours });
  }

  return (
    <>
      <div className="dlx-modal-overlay" onClick={onClose}>
        <div className="dlx-modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
          <div className="dlx-modal-header">
            <div>
              <div className="dlx-modal-title">Plan This Trip</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                {trip.pickupLocation} → {trip.dropoffLocation}
              </div>
            </div>
            <button className="dlx-modal-close" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="dlx-modal-body">

            {/* ── Cycle summary block ── */}
            {cycleLoading ? (
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin .8s linear infinite", flexShrink: 0 }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Fetching your cycle hours…
              </div>
            ) : noLogs ? (
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "#92400e" }}>
                <div style={{ fontWeight: 700, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  No Recent Duty Logs Found
                </div>
                No duty logs found in the last 8 days. Please add your duty logs before planning a compliant trip.
                <div style={{ marginTop: 8 }}>
                  <a href="/driver/duty-logs" style={{ fontSize: 12, fontWeight: 600, color: "#92400e", textDecoration: "underline" }}>Go to Duty Logs →</a>
                </div>
              </div>
            ) : cycleExhausted ? (
              <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "#dc2626" }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>⛔ 70-Hour Cycle Limit Reached</div>
                You have reached the 70-hour cycle limit. Please take the required off-duty reset before planning a new trip.
              </div>
            ) : (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#15803d", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8 }}>HOS Cycle — Auto Calculated</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {[
                    { label: "Hours Used",      value: `${(cycle.total_cycle_hours_used || 0).toFixed(1)}h`, color: "#0f172a" },
                    { label: "Hours Remaining", value: `${(cycle.cycle_hours_remaining || 0).toFixed(1)}h`,  color: cycle.cycle_hours_remaining < 10 ? "#dc2626" : "#059669" },
                    { label: "Cycle Limit",     value: `${cycle.cycle_limit || 70}h`,                        color: "#64748b" },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: s.color, letterSpacing: "-.3px" }}>{s.value}</div>
                      <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                {cycleError && <div style={{ fontSize: 11, color: "#d97706", marginTop: 6 }}>⚠ {cycleError}</div>}
              </div>
            )}

            {/* ── Current Location with GPS + Map buttons ── */}
            <div className="dlx-form-field">
              <label className="dlx-label">Current Location <span style={{ color: "#dc2626" }}>*</span></label>
              <div style={{ display: "flex", gap: 8 }}>
                <LocationAutocomplete
                  name="currentLocation"
                  value={currentLocation}
                  placeholder="e.g. Nagpur, Maharashtra"
                  className="dlx-input"
                  onChange={e => handleManualInput(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={handleGPS} disabled={gpsLoading}
                  title="Use my GPS location"
                  style={{ padding: "0 10px", border: "1.5px solid #e2e8f0", borderRadius: 6, background: "#fff", cursor: "pointer", color: "#2563eb", flexShrink: 0, display: "flex", alignItems: "center" }}>
                  {gpsLoading
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin .8s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
                  }
                </button>
                <button type="button" onClick={() => setShowMapPicker(true)}
                  title="Pick location on map"
                  style={{ padding: "0 10px", border: "1.5px solid #e2e8f0", borderRadius: 6, background: "#fff", cursor: "pointer", color: "#2563eb", flexShrink: 0, display: "flex", alignItems: "center" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                </button>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                {currentCoords
                  ? <span style={{ color: "#059669", fontWeight: 600 }}>✓ Exact GPS coordinates locked in — precise routing guaranteed</span>
                  : "📍 GPS button · 🗺 Map pin · or type any city/village name"}
              </div>
            </div>

            {/* ── Co-driver ── */}
            <div className="dlx-form-field">
              <label className="dlx-label">
                Co-Driver Name <span style={{ fontSize: 11, fontWeight: 400, color: "#94a3b8" }}>(optional)</span>
              </label>
              <input className="dlx-input" type="text" value={coDriver}
                onChange={e => setCoDriver(e.target.value)} placeholder="N/A if solo" />
            </div>

            {error && <div className="dlx-error-text">{error}</div>}
          </div>

          <div className="dlx-modal-footer">
            <button className="dlx-btn dlx-btn-secondary" onClick={onClose}>Cancel</button>
            <button
              className="dlx-btn dlx-btn-primary"
              onClick={handleConfirm}
              disabled={cannotPlan}
              title={
                noLogs         ? "Add duty logs before planning" :
                cycleExhausted ? "Cycle limit reached — off-duty reset required" : ""
              }
            >
              Plan Trip →
            </button>
          </div>
        </div>
      </div>

      {showMapPicker && (
        <MapPickerModal
          initialLocation={currentLocation}
          onClose={() => setShowMapPicker(false)}
          onConfirm={({ name, coords }) => {
            setCurrentLocation(name);
            setCurrentCoords(coords);
            setError("");
            setShowMapPicker(false);
          }}
        />
      )}
    </>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function DriverMyTrips() {
  const navigate     = useNavigate();
  const location     = useLocation();
  const [trips, setTrips] = useState(() => getAcceptedTrips());
  const [modalTrip, setModalTrip]         = useState(null);
  const [modalLocationError, setModalLocationError] = useState(false);

  // If navigated back with ?replan=TRIP_ID, re-read fresh data and auto-open modal
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const replanId = params.get("replan");
    const isLocError = params.get("loc_error") === "1";
    if (replanId) {
      const freshTrips = getAcceptedTrips();
      setTrips(freshTrips);
      const trip = freshTrips.find(t => t.id === replanId);
      if (trip) { setModalTrip(trip); setModalLocationError(isLocError); }
      window.history.replaceState({}, "", "/driver/my-trips");
    }
  }, [location.search]);

  function handleConfirm({ currentLocation, currentCoords, locationToSend, coDriver, cycleHours }) {
    saveTripPlanInputs(modalTrip.id, { currentLocation, currentCoords, cycleHours, coDriver });
    const profile = getDriverProfile();
    const email   = getDriverEmail();
    navigate("/trip-planner", {
      state: {
        current_location:         locationToSend,
        current_location_label:   currentLocation,
        pickup_location:          modalTrip.pickupLocation,
        dropoff_location:         modalTrip.dropoffLocation,
        current_cycle_used_hours: cycleHours,
        driver_email:             email,
        driver_name:              profile.name,
        carrier_name:             profile.carrier,
        main_office_address:      profile.office,
        vehicle_numbers:          profile.vehicle,
        co_driver_name:           coDriver || "N/A",
        shipper_and_commodity:    modalTrip.cargoType || "",
        trip_id:                  modalTrip.id,
      },
    });
  }

  if (trips.length === 0) {
    return (
      <DriverLayout pageTitle="My Trips" subtitle="View your accepted and completed dispatch trips">
        <div className="dlx-empty">
          <div className="dlx-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
            </svg>
          </div>
          <div className="dlx-empty-title">No Trips Yet</div>
          <div className="dlx-empty-desc">
            You haven't accepted any dispatches yet. Go to Available Dispatches to find and accept tasks.
          </div>
        </div>
      </DriverLayout>
    );
  }

  return (
    <DriverLayout pageTitle="My Trips" subtitle="View your accepted and completed dispatch trips">

      {modalTrip && (
        <PlanTripModal
          trip={modalTrip}
          onClose={() => { setModalTrip(null); setModalLocationError(false); }}
          onConfirm={handleConfirm}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {trips.map((trip) => {
          const isInProgress = (trip.tripStatus || "in_progress") === "in_progress";
          const saved = getTripPlanInputs(trip.id);
          return (
            <div key={trip.id} className="dlx-card dlx-card-pad"
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>

              <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: ".5px" }}>{trip.id}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                  {trip.pickupLocation} → {trip.dropoffLocation}
                </span>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {trip.cargoType} · {trip.cargoWeight} · {trip.pickupDate}
                </span>
                {/* Show saved location if exists */}
                {saved && isInProgress && (
                  <span style={{ fontSize: 11, color: "#2563eb", display: "flex", alignItems: "center", gap: 4 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    From: {saved.currentLocation} · {saved.cycleHours}h used
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, flexWrap: "wrap" }}>
                <span className={`dlx-badge ${isInProgress ? "dlx-badge-blue" : "dlx-badge-green"}`}>
                  {isInProgress ? "In Progress" : "Completed"}
                </span>
                {isInProgress && (
                  <button className="dlx-btn dlx-btn-primary" onClick={() => { setModalTrip(trip); setModalLocationError(false); }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/>
                      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
                    </svg>
                    {saved ? "Re-Plan Trip" : "Plan Trip"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DriverLayout>
  );
}
