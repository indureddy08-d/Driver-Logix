/**
 * StatusBadge.jsx — Professional status badges for tracking dashboard
 * Supports task statuses and HOS compliance statuses
 */

export default function StatusBadge({ status, type = "task" }) {
  const getBadgeConfig = () => {
    if (type === "task") {
      const taskStatuses = {
        "Accepted": { color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
        "Going to Pickup": { color: "#8b5cf6", bg: "rgba(139,92,246,0.1)" },
        "Loading": { color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
        "In Transit": { color: "#10b981", bg: "rgba(16,185,129,0.1)" },
        "On Break": { color: "#64748b", bg: "rgba(100,116,139,0.1)" },
        "Delivered": { color: "#059669", bg: "rgba(5,150,105,0.1)" },
      };
      return taskStatuses[status] || { color: "#64748b", bg: "rgba(100,116,139,0.1)" };
    }
    
    if (type === "hos") {
      const hosStatuses = {
        "Safe": { color: "#059669", bg: "rgba(5,150,105,0.1)" },
        "Warning": { color: "#d97706", bg: "rgba(217,119,6,0.1)" },
        "Violation": { color: "#dc2626", bg: "rgba(220,38,38,0.1)" },
      };
      return hosStatuses[status] || { color: "#64748b", bg: "rgba(100,116,139,0.1)" };
    }
    
    return { color: "#64748b", bg: "rgba(100,116,139,0.1)" };
  };

  const config = getBadgeConfig();

  return (
    <span
      className="status-badge"
      style={{
        color: config.color,
        backgroundColor: config.bg,
        border: `1px solid ${config.color}20`,
      }}
    >
      {status}
    </span>
  );
}
