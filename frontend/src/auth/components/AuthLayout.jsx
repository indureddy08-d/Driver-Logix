/**
 * AuthLayout.jsx — Unified split-screen layout for all auth pages.
 *
 * variant="manager"  →  navy left panel, company-focused copy
 * variant="driver"   →  slate left panel, driver-focused copy
 */

const CONTENT = {
  manager: {
    tagline: "AI-powered ELD Trip Planning & HOS Compliance",
    headline: "Plan compliant trips, manage drivers, and reduce HOS violations with intelligent logistics automation.",
    features: [
      "Verified company and driver access",
      "HOS-ready trip planning",
      "AI-powered compliance insights",
    ],
    stats: [
      { value: "70h", label: "Cycle tracking" },
      { value: "49 CFR", label: "Part 395" },
      { value: "ELD", label: "Auto logs" },
    ],
  },
  driver: {
    tagline: "AI-powered ELD Trip Planning & HOS Compliance",
    headline: "Plan compliant trips, manage drivers, and reduce HOS violations with intelligent logistics automation.",
    features: [
      "Verified company and driver access",
      "HOS-ready trip planning",
      "AI-powered compliance insights",
    ],
    stats: [
      { value: "11h", label: "Drive limit" },
      { value: "70h", label: "8-day cycle" },
      { value: "ELD", label: "Auto logs" },
    ],
  },
};

const TruckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1" />
    <path d="M16 8h4l3 5v3h-7V8z" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function AuthLayout({ children, variant = "manager" }) {
  const c = CONTENT[variant];
  const isDriver = variant === "driver";

  return (
    <div className="auth-shell">

      {/* ── Left panel ── */}
      <div className="auth-left">
        <div className="auth-left-inner">

          {/* Brand */}
          <div className="auth-brand">
            <div className="auth-brand-icon">
              <TruckIcon />
            </div>
            <div className="auth-brand-text">
              <div className="auth-brand-name">DriveLogix AI</div>
              <div className="auth-brand-tagline">{isDriver ? "Driver Portal" : "Fleet Management"}</div>
            </div>
          </div>

          {/* Tagline */}
          <div className="auth-left-tagline">{c.tagline}</div>

          {/* Headline */}
          <div className="auth-left-headline">
            <p>{c.headline}</p>
          </div>

          {/* Features */}
          <ul className="auth-features">
            {c.features.map((f) => (
              <li key={f} className="auth-feature-item">
                <span className="auth-feature-check"><CheckIcon /></span>
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {/* Stats */}
          <div className="auth-stats">
            {c.stats.map((s) => (
              <div key={s.label} className="auth-stat">
                <span className="auth-stat-value">{s.value}</span>
                <span className="auth-stat-label">{s.label}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="auth-right">
        <div className="auth-card">
          {children}
        </div>
      </div>

    </div>
  );
}
