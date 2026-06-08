/**
 * TripResults.jsx
 * Full-page planned trip view — sidebar + sticky tab bar + full-width content.
 * Uses .trip-results-light scope to override dark App.css variables.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DriverSidebar from "./driver/DriverSidebar";
import SummaryCard from "./results/SummaryCard";
import RouteTimeline from "./results/RouteTimeline";
import RouteInstructions from "./results/RouteInstructions";
import ELDLogSheet from "./results/ELDLogSheet";
import RouteMap from "./results/RouteMap";
import "./trip-results-light.css";

const TABS = [
  { id: "summary",      label: "Summary" },
  { id: "map",          label: "Map & Route" },
  { id: "stops",        label: "Stops & Rests" },
  { id: "instructions", label: "Route Instructions" },
  { id: "eld",          label: "ELD Log Sheets" },
];

export default function TripResults({ result, routeData, routeLoading, routeError, onBack, tripId }) {
  const [activeTab, setActiveTab] = useState("summary");
  const navigate = useNavigate();

  return (
    <div className="trip-results-light" style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>

      {/* Sidebar */}
      <DriverSidebar />

      {/* Main area — sits beside the sidebar */}
      <div style={{ marginLeft: 240, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* ── Top header bar ── */}
        <div style={{
          background: "#ffffff", borderBottom: "1px solid #e2e8f0",
          padding: "16px 28px 0", position: "sticky", top: 0, zIndex: 50,
        }}>
          {/* Back + title row */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            <button
              onClick={onBack}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: "none", border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: 600, color: "#2563eb", padding: 0,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Back to My Trips
            </button>
            <span style={{ color: "#cbd5e1", fontSize: 14 }}>|</span>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", margin: 0 }}>Trip Plan</h1>
            <span style={{ fontSize: 13, color: "#64748b", marginLeft: 4 }}>HOS-compliant route</span>

            {/* Update Location button — shown when tripId is available */}
            {tripId && (
              <button
                onClick={() => navigate(`/driver/my-trips?replan=${tripId}`)}
                style={{
                  marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "6px 14px", background: "#fff",
                  border: "1.5px solid #e2e8f0", borderRadius: 8,
                  fontSize: 12, fontWeight: 600, color: "#475569", cursor: "pointer",
                  transition: "border-color .15s, color .15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.color = "#2563eb"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#475569"; }}
                title="Wrong location or village not found? Update your current location and re-plan."
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                Wrong location? Update
              </button>
            )}
          </div>

          {/* Tab bar */}
          <div style={{ display: "flex", gap: 0, overflowX: "auto", scrollbarWidth: "none" }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  background: "none", border: "none", cursor: "pointer",
                  padding: "10px 16px", whiteSpace: "nowrap",
                  fontSize: 13, fontWeight: activeTab === tab.id ? 700 : 500,
                  color: activeTab === tab.id ? "#0f172a" : "#64748b",
                  borderBottom: activeTab === tab.id ? "2px solid #2563eb" : "2px solid transparent",
                  transition: "color .15s",
                }}
              >
                {tab.label}
                {tab.id === "map" && routeData && !routeData.from_cache && (
                  <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 3, background: "rgba(5,150,105,.1)", color: "#059669" }}>Live</span>
                )}
                {tab.id === "eld" && result?.eld_logs?.length > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 3, background: "#f1f5f9", color: "#64748b" }}>{result.eld_logs.length}</span>
                )}
                {tab.id === "stops" && result?.stops?.length > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 3, background: "#f1f5f9", color: "#64748b" }}>{result.stops.length}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Full-width scrollable content ── */}
        <div style={{ flex: 1, padding: "28px 28px", overflowY: "auto" }}>
          {activeTab === "summary" && (
            <SummaryCard
              summary={result.summary}
              warnings={result.warnings}
              assumptions={result.assumptions}
              stops={result.stops}
            />
          )}
          {activeTab === "map" && (
            <RouteMap
              routeData={routeData}
              loading={routeLoading}
              error={routeError}
            />
          )}
          {activeTab === "stops" && <RouteTimeline stops={result.stops} />}
          {activeTab === "instructions" && <RouteInstructions instructions={result.route_instructions} />}
          {activeTab === "eld" && (
            <ELDLogSheet
              logs={result.eld_logs}
              driverInfo={result.driver_info}
              totalDistanceMiles={result.summary.total_distance_miles}
            />
          )}
        </div>

      </div>
    </div>
  );
}
