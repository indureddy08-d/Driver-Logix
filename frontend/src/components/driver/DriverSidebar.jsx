import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../dlx-design.css";

const TruckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);
const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);
const DispatchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);
const TripIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
  </svg>
);
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const DutyLogIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const TrackerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const MenuIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const NAV = [
  { path: "/driver/dashboard",             label: "Dashboard",            icon: <GridIcon />,     section: "main" },
  { path: "/driver/available-dispatches",  label: "Available Dispatches", icon: <DispatchIcon />, section: "main" },
  { path: "/driver/my-trips",              label: "My Trips",             icon: <TripIcon />,     section: "main" },
  { path: "/driver/duty-tracker",          label: "Duty Tracker",         icon: <TrackerIcon />,  section: "main" },
  { path: "/driver/duty-logs",             label: "Duty Logs",            icon: <DutyLogIcon />,  section: "main" },
  { path: "/driver/profile",               label: "Profile",              icon: <UserIcon />,     section: "account" },
];

export default function DriverSidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("dlx_driver_token");
    window.location.href = "/driver/login";
  }

  return (
    <>
      <button className="dlx-mobile-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
        <MenuIcon />
      </button>

      <div className={`dlx-overlay ${open ? "open" : ""}`} onClick={() => setOpen(false)} />

      <aside className={`dlx-sidebar ${open ? "open" : ""}`}>
        {/* Brand */}
        <Link to="/driver/dashboard" className="dlx-brand" onClick={() => setOpen(false)}>
          <div className="dlx-brand-icon"><TruckIcon /></div>
          <div className="dlx-brand-text">
            <span className="dlx-brand-name">DriveLogix AI</span>
            <span className="dlx-brand-sub">Driver Portal</span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="dlx-nav">
          <div className="dlx-nav-section-label">Main</div>
          {NAV.filter(i => i.section === "main").map(item => (
            <Link key={item.path} to={item.path}
              className={`dlx-nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => setOpen(false)}>
              {item.icon} {item.label}
            </Link>
          ))}
          <div className="dlx-nav-section-label" style={{ marginTop: 8 }}>Account</div>
          {NAV.filter(i => i.section === "account").map(item => (
            <Link key={item.path} to={item.path}
              className={`dlx-nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => setOpen(false)}>
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="dlx-sidebar-footer">
          <button className="dlx-nav-item" onClick={handleLogout} style={{ width: "100%" }}>
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
