// ManagerDashboard.jsx — /manager/dashboard (placeholder)
import { useNavigate } from "react-router-dom";
import { Building2, LogOut, Truck, ClipboardList, Users, BarChart3 } from "lucide-react";

const CARDS = [
  { icon: <Truck size={22} />,         title: "Trip Planning",     desc: "Plan HOS-compliant routes for your drivers.",   color: "#4f8ef7" },
  { icon: <Users size={22} />,         title: "Driver Management", desc: "Assign drivers to jobs and track availability.", color: "#0ea572" },
  { icon: <ClipboardList size={22} />, title: "Job Board",         desc: "Post and manage transport tasks.",               color: "#7c5ce8" },
  { icon: <BarChart3 size={22} />,     title: "Compliance Reports",desc: "ELD logs, HOS violations, and audit trails.",    color: "#e8960a" },
];

export default function ManagerDashboard() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("dlx_manager_token");
    navigate("/manager/login");
  }

  return (
    <div className="dash-shell">
      {/* Header */}
      <header className="dash-header">
        <div className="dash-header-inner">
          <div className="auth-brand" style={{ gap: 10 }}>
            <div className="auth-brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="1" />
                <path d="M16 8h4l3 5v3h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <div>
              <div className="auth-brand-name">DriveLogix AI</div>
              <div className="auth-brand-tagline">Manager Dashboard</div>
            </div>
          </div>
          <button className="dash-logout-btn" onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      {/* Welcome */}
      <main className="dash-main">
        <div className="dash-welcome">
          <Building2 size={40} className="dash-welcome-icon" />
          <h1 className="dash-welcome-title">Welcome to DriveLogix AI Manager Dashboard.</h1>
          <p className="dash-welcome-sub">
            Your company account is active. The features below are coming soon.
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
          <p>In the meantime, use the existing ELD Trip Planner:</p>
          <button className="auth-btn dash-planner-btn" onClick={() => navigate("/")}>
            Open ELD Trip Planner
          </button>
        </div>
      </main>
    </div>
  );
}
