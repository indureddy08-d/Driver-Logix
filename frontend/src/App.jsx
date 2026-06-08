import { useState, useEffect } from "react";
import { Truck, RotateCcw, XCircle, CheckCircle, BedDouble, FileText, ArrowLeft } from "lucide-react";
import { Navigate, useNavigate, useLocation as useRouterLocation } from "react-router-dom";
import TripForm from "./components/TripForm";
import TripResults from "./components/TripResults";
import SummaryCard from "./components/results/SummaryCard";
import RouteTimeline from "./components/results/RouteTimeline";
import RouteInstructions from "./components/results/RouteInstructions";
import ELDLogSheet from "./components/results/ELDLogSheet";
import RouteMap from "./components/results/RouteMap";
import HeaderDutyControl from "./components/HeaderDutyControl";
import HistoryButton from "./components/history/HistoryButton";
import { useTripPlanner } from "./hooks/useTripPlanner";
import { useDutySession } from "./hooks/useDutySession";
import "./App.css";

const TABS = [
  { id: "summary",      label: "Summary" },
  { id: "map",          label: "Map & Route" },
  { id: "stops",        label: "Stops & Rests" },
  { id: "instructions", label: "Route Instructions" },
  { id: "eld",          label: "ELD Log Sheets" },
];

export default function App() {
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();
  const { form, result, loading, error, activeTab, setActiveTab,
          handleChange, handleSubmit, reset, loadPreset, planDirect,
          recentTrips, loadRecentTrip, clearTrips, removeTrip } = useTripPlanner();
  const dutySession = useDutySession(result);

  const routeData = result?.route ?? null;

  const [activePresetId, setActivePresetId] = useState(null);
  const [activeTripId, setActiveTripId]     = useState(null);
  const [autoMode, setAutoMode]             = useState(false);
  const [submitted, setSubmitted]           = useState(false);

  useEffect(() => {
    const state = routerLocation.state;
    if (!state?.current_location) return;
    if (submitted) return;

    const formData = {
      current_location:         state.current_location,
      current_location_label:   state.current_location_label || state.current_location,
      pickup_location:          state.pickup_location         || "",
      dropoff_location:         state.dropoff_location        || "",
      current_cycle_used_hours: state.current_cycle_used_hours || "",
      driver_email:             state.driver_email            || "",
      driver_name:              state.driver_name             || "",
      carrier_name:             state.carrier_name            || "",
      main_office_address:      state.main_office_address     || "",
      vehicle_numbers:          state.vehicle_numbers         || "",
      co_driver_name:           state.co_driver_name          || "",
      shipper_and_commodity:    state.shipper_and_commodity   || "",
    };

    setActiveTripId(state.trip_id || null);
    setAutoMode(true);
    setSubmitted(true);
    planDirect(formData);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routerLocation.state]);

  // Show loading spinner immediately if state has data (before effect fires)
  const hasIncomingState = !!routerLocation.state?.current_location;

  const showingResults = loading || !!result || !!error;
  const mobileView = showingResults ? "results" : "form";

  function handleLoadPreset(preset) { loadPreset(preset); setActivePresetId(preset.id); }
  function handleChange_(e) { setActivePresetId(null); handleChange(e); }
  function handleDismissError() { reset(); setActivePresetId(null); }
  function handleLoadRecentTrip(trip) { loadRecentTrip(trip); setActivePresetId(null); }
  function handleReset() { reset(); setActivePresetId(null); setAutoMode(false); }

  if (!autoMode && !hasIncomingState) return <Navigate to="/driver/my-trips" replace />;

  // â”€â”€ autoMode: TripResults owns its full-page layout â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (autoMode) {
    if (loading) {
      return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid #e2e8f0", borderTopColor: "#2563eb", animation: "spin .8s linear infinite" }} />
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>Calculating HOS-compliant route...</p>
        </div>
      );
    }
    if (error) {
      const isLocationError = error.message?.includes("Could not find location");
      return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", alignItems: "center", justifyContent: "center", padding: 32 }}>
          <div style={{ maxWidth: 480, width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
            <button onClick={() => navigate("/driver/my-trips")} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#2563eb", padding: 0, width: "fit-content" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
              Back to My Trips
            </button>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12, background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "16px 20px" }}>
              <XCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ display: "block", fontSize: 14, color: "#dc2626", marginBottom: 4 }}>
                  {isLocationError ? "Location Not Found" : error.status === 422 ? "Trip Cannot Be Planned" : error.status === 400 ? "Invalid Input" : "Planning Error"}
                </strong>
                <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>{error.message}</p>
              </div>
            </div>
            {isLocationError && (
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "14px 18px", fontSize: 13, color: "#92400e" }}>
                <strong style={{ display: "block", marginBottom: 4 }}>What to do?</strong>
                The pickup or dropoff location in this dispatch was entered with a spelling mistake by the manager.
                Please contact your manager to correct the location name and re-assign the task.
                {activeTripId && (
                  <button
                    onClick={() => navigate(`/driver/my-trips?replan=${activeTripId}&loc_error=1`)}
                    style={{ display: "block", marginTop: 10, padding: "7px 14px", background: "#92400e", color: "#fff", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                  >
                    Re-Plan with Different Location
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }
    if (!result) {
      return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid #e2e8f0", borderTopColor: "#2563eb", animation: "spin .8s linear infinite" }} />
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>Calculating HOS-compliant route...</p>
        </div>
      );
    }
    return (
      <TripResults
        result={result}
        routeData={routeData}
        routeLoading={loading}
        routeError={null}
        onBack={() => window.history.back()}
        tripId={activeTripId}
      />
    );
  }

  // â”€â”€ Normal mode: original dark split-panel layout â€” completely unchanged â”€â”€â”€
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon"><Truck size={15} strokeWidth={2.5} /></div>
            <div className="brand-text">
              <div className="brand-name">ELD Trip Planner</div>
              <div className="brand-sub">HOS-Compliant Route Planning</div>
            </div>
          </div>
          <div className="header-controls">
            <HistoryButton
              trips={recentTrips}
              onLoad={handleLoadRecentTrip}
              onClear={clearTrips}
              onRemove={removeTrip}
            />
            <HeaderDutyControl session={dutySession} />
          </div>
        </div>
      </header>

      <main className="app-main">
        <aside className={`form-panel ${mobileView === "results" ? "mobile-hidden" : ""}`}>
          <TripForm
            form={form}
            onChange={handleChange_}
            onSubmit={handleSubmit}
            onLoadPreset={handleLoadPreset}
            activePresetId={activePresetId}
            loading={loading}
          />
          {result && (
            <button className="btn-text-link" onClick={handleReset}>
              <RotateCcw size={12} /> Plan another trip
            </button>
          )}
        </aside>

        <section className={`results-panel ${mobileView === "form" ? "mobile-hidden" : ""}`}>
          <button className="mobile-back-btn" onClick={handleReset} aria-label="Back to form">
            <ArrowLeft size={14} /> Back to form
          </button>

          {error && (
            <div className="results-content">
              <div className="error-banner">
                <XCircle size={18} />
                <div>
                  <strong>
                    {error.status === 422 ? "Trip Cannot Be Planned"
                      : error.status === 400 ? "Invalid Input"
                      : error.status === 0 ? "Connection Error"
                      : "Planning Error"}
                  </strong>
                  <p>{error.message}</p>
                </div>
                <button className="error-dismiss" onClick={handleDismissError} aria-label="Dismiss error">
                  <XCircle size={14} />
                </button>
              </div>
            </div>
          )}

          {!error && loading && (
            <div className="empty-state">
              <div className="loading-spinner" />
              <p>Calculating HOS-compliant route...</p>
            </div>
          )}

          {!error && !loading && result && (
            <div className="results-content">
              <div className="tab-bar">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                    {tab.id === "map" && routeData && !routeData.from_cache && (
                      <span className="tab-badge live-badge">Live</span>
                    )}
                    {tab.id === "eld" && result.eld_logs.length > 0 && (
                      <span className="tab-badge">{result.eld_logs.length}</span>
                    )}
                    {tab.id === "stops" && result.stops.length > 0 && (
                      <span className="tab-badge">{result.stops.length}</span>
                    )}
                  </button>
                ))}
              </div>
              <div className="tab-content">
                {activeTab === "summary" && (
                  <SummaryCard summary={result.summary} warnings={result.warnings}
                    assumptions={result.assumptions} stops={result.stops} />
                )}
                {activeTab === "map" && (
                  <RouteMap routeData={loading ? null : routeData}
                    loading={loading} error={null} />
                )}
                {activeTab === "stops" && <RouteTimeline stops={result.stops} />}
                {activeTab === "instructions" && <RouteInstructions instructions={result.route_instructions} />}
                {activeTab === "eld" && (
                  <ELDLogSheet logs={result.eld_logs} driverInfo={result.driver_info}
                    totalDistanceMiles={result.summary.total_distance_miles} />
                )}
              </div>
            </div>
          )}

          {!error && !loading && !result && (
            <div className="empty-state">
              <div className="empty-icon"><Truck size={44} /></div>
              <h3>Ready to Plan</h3>
              <p>Enter a route and cycle hours to generate a fully HOS-compliant trip plan with ELD log sheets.</p>
              <div className="empty-features">
                <span className="empty-feature"><CheckCircle size={12} strokeWidth={2} /> HOS-compliant scheduling</span>
                <span className="empty-feature"><BedDouble size={12} strokeWidth={2} /> Break &amp; sleeper insertion</span>
                <span className="empty-feature"><FileText size={12} strokeWidth={2} /> Multi-day ELD log sheets</span>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

