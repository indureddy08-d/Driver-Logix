// TrustBadge.jsx — minimal security indicator
const ShieldIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export default function TrustBadge({ text }) {
  return (
    <span className="trust-badge">
      <ShieldIcon />
      {text}
    </span>
  );
}
