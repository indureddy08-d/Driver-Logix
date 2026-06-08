// DriverDashboard.jsx — /driver/dashboard (placeholder)
import { useNavigate } from "react-router-dom";
import { Truck, LogOut, MapPin, ClipboardList, FileText, Clock } from "lucide-react";

const CARDS = [
  { icon: <ClipboardList size={22} />, title: "Assigned Jobs",     desc: "View and accept transport tasks from fleet managers.", color: "#059669" },
  { icon: <MapPin size={22} />,        title: "Active Trip",        desc: "Track your current route and stop schedule.",          color: "#2563eb" },
  { icon: <FileText size={22} />,      title: "ELD Log Sheets",     desc: "View and download your daily duty log records.",       color: "#7c3aed" },
  { icon: <Clock size={22} />,         title: "HOS Status",         desc: "Monitor your hours of service and cycle usage.",       color: "#d97706" },
];

export default function DriverDashboard() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("dlx_driver_token");
    navigate("/driver/login");
  }

  return (
    <div className="dash-shell driver-dash-shell">

      {/* Header */}
      <header className="dash-header driver-dash-header">
        <div className="dash-header-inner">
          <div className="auth-brand" style={{ gap: 10 }}>
            <div className="auth-brand-icon driver-brand-icon" style={{ width: 36, height: 36 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="1" />
                <path d="M16 8h4l3 5v3h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <div>
              <div className="auth-brand-name" style={{ color: "#1e293b" }}>DriveLogix AI</div>
              <div className="auth-brand-tagline" style={{ color: "#94a3b8" }}>Driver Dashboard</div>
            </div>
          </div>
          <button className="dash-logout-btn" onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      {/* Welcome */}
      <main className="dash-main">
        <div className="dash-welcome driver-dash-welcome">
          <div className="driver-dash-icon-wrap">
            <Truck size={36} />
          </div>
          <h1 className="dash-welcome-title">Welcome to DriveLogix AI Driver Dashboard.</h1>
          <p className="dash-welcome-sub">
            Your driver profile is active. The features below are coming soon — stay tuned for job assignments and ELD tools.
          </p>
        </div>

        {/* Feature cards */}
        <div className="dash-cards">
          {CARDS.map((c) => (
            <div key={c.title} className="dash-card">
              <div className="dash-card-icon" style={{ color: c.color, background: `${c.color}18` }}>
                {c.icon}
              </div>
              <div className="dash-card-title">{c.title}</div>
              <div className="dash-card-desc">{c.desc}</div>
              <span className="dash-card-soon">Coming Soon</span>
            </div>
          ))}
        </div>

        {/* Trip planner link */}
        <div className="dash-planner-link">
          <p>In the meantime, use the ELD Trip Planner:</p>
          <button className="auth-btn driver-btn dash-planner-btn" onClick={() => navigate("/")}>
            Open ELD Trip Planner
          </button>
        </div>
      </main>

    </div>
  );
}
