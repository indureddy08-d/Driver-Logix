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
const ClipboardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="2" width="6" height="4" rx="1"/>
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
    <line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/>
  </svg>
);
const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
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
  { path: "/manager/dashboard",      label: "Dashboard",       icon: <GridIcon /> },
  { path: "/manager/dispatch-board", label: "Dispatch Board",  icon: <ClipboardIcon /> },
  { path: "/manager/driver-tracking",label: "Driver Tracking", icon: <MapPinIcon /> },
  { path: "/manager/profile",        label: "Profile",         icon: <UserIcon /> },
];

export default function ManagerSidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("dlx_manager_token");
    window.location.href = "/manager/login";
  }

  return (
    <>
      <button className="dlx-mobile-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
        <MenuIcon />
      </button>

      <div className={`dlx-overlay ${open ? "open" : ""}`} onClick={() => setOpen(false)} />

      <aside className={`dlx-sidebar ${open ? "open" : ""}`}>
        {/* Brand */}
        <Link to="/manager/dashboard" className="dlx-brand" onClick={() => setOpen(false)}>
          <div className="dlx-brand-icon"><TruckIcon /></div>
          <div className="dlx-brand-text">
            <span className="dlx-brand-name">DriveLogix AI</span>
            <span className="dlx-brand-sub">Fleet Manager</span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="dlx-nav">
          <div className="dlx-nav-section-label">Main</div>
          {NAV.slice(0, 3).map(item => (
            <Link key={item.path} to={item.path}
              className={`dlx-nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => setOpen(false)}>
              {item.icon} {item.label}
            </Link>
          ))}
          <div className="dlx-nav-section-label" style={{ marginTop: 8 }}>Account</div>
          {NAV.slice(3).map(item => (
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
