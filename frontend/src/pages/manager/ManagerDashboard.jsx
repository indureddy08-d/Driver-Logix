import { Link } from "react-router-dom";
import { useMemo } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import { getDispatches } from "../../utils/dispatchStore";

const TruckIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
const UsersIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const CheckIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const ClockIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const PlusIcon   = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const MapPinIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;

const STATUS_BADGE = {
  open:      "dlx-badge dlx-badge-blue",
  accepted:  "dlx-badge dlx-badge-amber",
  completed: "dlx-badge dlx-badge-green",
};

export default function ManagerDashboard() {
  const dispatches = useMemo(() => getDispatches(), []);
  const open       = dispatches.filter(d => d.status === "open").length;
  const accepted   = dispatches.filter(d => d.status === "accepted").length;
  const completed  = dispatches.filter(d => d.status === "completed").length;

  const stats = [
    { label: "Total Dispatches", value: String(dispatches.length), desc: "All posted tasks",       icon: <TruckIcon />,  color: "blue"   },
    { label: "Drivers on Task",  value: String(accepted),          desc: "Currently accepted",     icon: <UsersIcon />,  color: "green"  },
    { label: "Completed",        value: String(completed),         desc: "Successfully delivered", icon: <CheckIcon />,  color: "purple" },
    { label: "Open / Pending",   value: String(open),              desc: "Awaiting acceptance",    icon: <ClockIcon />,  color: "amber"  },
  ];

  const recent = dispatches.slice(0, 6);

  return (
    <ManagerLayout pageTitle="Dashboard" subtitle="Overview of your fleet operations">

      {/* Stats */}
      <div className="dlx-stats-grid">
        {stats.map((s) => (
          <div key={s.label} className="dlx-stat-card">
            <div className={`dlx-stat-icon dlx-stat-icon-${s.color}`}>{s.icon}</div>
            <div className="dlx-stat-body">
              <div className="dlx-stat-value">{s.value}</div>
              <div className="dlx-stat-label">{s.label}</div>
              <div className="dlx-stat-desc">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="dlx-section-title">Quick Actions</div>
      <div className="dlx-action-grid">
        <Link to="/manager/dispatch-board" className="dlx-action-card">
          <div className="dlx-action-icon dlx-stat-icon-blue"><PlusIcon /></div>
          <div>
            <div className="dlx-action-title">Post New Dispatch</div>
            <div className="dlx-action-desc">Create a transport task and publish it for drivers to accept.</div>
          </div>
        </Link>
        <Link to="/manager/driver-tracking" className="dlx-action-card">
          <div className="dlx-action-icon dlx-stat-icon-green"><MapPinIcon /></div>
          <div>
            <div className="dlx-action-title">Driver Tracking</div>
            <div className="dlx-action-desc">Monitor active drivers, task progress and HOS compliance.</div>
          </div>
        </Link>
      </div>

      {/* Recent dispatches */}
      <div className="dlx-section-title">Recent Dispatches</div>
      <div className="dlx-table-card">
        <div className="dlx-table-head" style={{ gridTemplateColumns: "1.2fr 1.8fr 1fr 1fr 0.8fr" }}>
          <span>ID</span><span>Route</span><span>Cargo</span><span>Date</span><span>Status</span>
        </div>
        {recent.length === 0 ? (
          <div className="dlx-table-empty">No dispatches yet. Post your first task from the Dispatch Board.</div>
        ) : recent.map(d => (
          <div key={d.id} className="dlx-table-row" style={{ gridTemplateColumns: "1.2fr 1.8fr 1fr 1fr 0.8fr" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8" }}>{d.id}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{d.pickupLocation} → {d.dropoffLocation}</span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{d.cargoType}</span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{d.pickupDate}</span>
            <span className={STATUS_BADGE[d.status] || "dlx-badge dlx-badge-slate"}>{d.status}</span>
          </div>
        ))}
      </div>

    </ManagerLayout>
  );
}
