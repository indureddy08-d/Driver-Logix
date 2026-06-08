// RoleSelection.jsx — /auth landing page with role cards
import { useNavigate } from "react-router-dom";
import { Building2, Truck, ArrowRight } from "lucide-react";
import TrustBadge from "../components/TrustBadge";

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="role-shell">
      {/* Header */}
      <div className="role-header">
        <div className="auth-brand-icon role-brand-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="1" />
            <path d="M16 8h4l3 5v3h-7V8z" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        </div>
        <div>
          <div className="auth-brand-name">LOGO</div>
        </div>
      </div>

      {/* Title */}
      <div className="role-title-block">
        <h1 className="role-title">Welcome. Who are you?</h1>
        <p className="role-subtitle">Select your role to continue to the right portal.</p>
      </div>

      {/* Role cards */}
      <div className="role-cards">
        {/* Manager card — active */}
        <div className="role-card role-card-active" onClick={() => navigate("/manager/login")}>
          <div className="role-card-icon role-card-icon-manager">
            <Building2 size={28} />
          </div>
          <div className="role-card-body">
            <div className="role-card-title">Fleet Manager</div>
            <div className="role-card-desc">
              Post jobs, manage drivers, track compliance, and oversee transport operations.
            </div>
            <div className="role-card-badges">
              <TrustBadge text="Company verification required" />
              <TrustBadge text="Secure manager access" />
            </div>
          </div>
          <ArrowRight size={18} className="role-card-arrow" />
        </div>

        {/* Driver card — now active */}
        <div className="role-card role-card-active" onClick={() => navigate("/driver/login")}>
          <div className="role-card-icon role-card-icon-driver">
            <Truck size={28} />
          </div>
          <div className="role-card-body">
            <div className="role-card-title">
              Truck Driver
            </div>
            <div className="role-card-desc">
              View assigned trips, log duty status, and access your ELD records.
            </div>
            <div className="role-card-badges">
              <TrustBadge text="Verified driver profile" />
              <TrustBadge text="Secure task access" />
            </div>
          </div>
          <ArrowRight size={18} className="role-card-arrow" />
        </div>
      </div>

      {/* Footer trust row */}
      <div className="role-trust-row">
        <TrustBadge text="ELD & HOS ready" />
        <TrustBadge text="49 CFR Part 395 compliant" />
        <TrustBadge text="Secure manager access" />
      </div>
    </div>
  );
}
