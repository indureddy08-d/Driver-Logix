import { Link, useNavigate } from "react-router-dom";
import DriverLayout from "../../components/driver/DriverLayout";
import HeaderDutyControl from "../../components/HeaderDutyControl";
import HistoryButton from "../../components/history/HistoryButton";
import { useDutySession } from "../../hooks/useDutySession";
import { useRecentTrips } from "../../hooks/useRecentTrips";
import { getDispatches, getAcceptedTrips } from "../../utils/dispatchStore";

const DispatchIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const TripIcon    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>;
const CheckIcon   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const ClockIcon   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;

export default function DriverDashboard() {
  const navigate = useNavigate();
  const dutySession = useDutySession(null);
  const { trips: recentTrips, clearTrips, removeTrip } = useRecentTrips();

  const openDispatches  = getDispatches().filter(d => d.status === "open").length;
  const acceptedTrips   = getAcceptedTrips();
  const inProgressCount = acceptedTrips.filter(t => t.tripStatus === "in_progress").length;
  const completedCount  = acceptedTrips.filter(t => t.tripStatus === "completed").length;

  const stats = [
    { label: "Available Dispatches", value: String(openDispatches),  desc: "Open tasks from manager",  icon: <DispatchIcon />, color: "blue",   link: "/driver/available-dispatches" },
    { label: "Accepted Trips",       value: String(inProgressCount), desc: "Active trips in progress", icon: <TripIcon />,     color: "green",  link: "/driver/my-trips" },
    { label: "Completed Trips",      value: String(completedCount),  desc: "Trips delivered",          icon: <CheckIcon />,    color: "purple", link: "/driver/my-trips" },
    { label: "HOS Status",           value: "Safe",                  desc: "Hours remaining: 6.5 hrs", icon: <ClockIcon />,    color: "amber",  link: "/driver/my-trips" },
  ];

  function handleLoadRecentTrip(trip) {
    const p = new URLSearchParams({ ...trip.form, autosubmit: "1" });
    navigate(`/trip-planner?${p.toString()}`);
  }

  return (
    <DriverLayout
      pageTitle="Dashboard"
      subtitle="Overview of your dispatches and compliance status"
      topbarRight={
        <>
          <HeaderDutyControl session={dutySession} />
          {recentTrips?.length > 0 && (
            <HistoryButton trips={recentTrips} onLoad={handleLoadRecentTrip} onClear={clearTrips} onRemove={removeTrip} />
          )}
        </>
      }
    >

      {/* Stats */}
      <div className="dlx-stats-grid">
        {stats.map((s) => (
          <Link key={s.label} to={s.link} className="dlx-stat-card" style={{ textDecoration: "none" }}>
            <div className={`dlx-stat-icon dlx-stat-icon-${s.color}`}>{s.icon}</div>
            <div className="dlx-stat-body">
              <div className="dlx-stat-value">{s.value}</div>
              <div className="dlx-stat-label">{s.label}</div>
              <div className="dlx-stat-desc">{s.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="dlx-section-title">Quick Actions</div>
      <div className="dlx-action-grid">
        <Link to="/driver/available-dispatches" className="dlx-action-card">
          <div className="dlx-action-icon dlx-stat-icon-blue"><DispatchIcon /></div>
          <div>
            <div className="dlx-action-title">Find Available Dispatches</div>
            <div className="dlx-action-desc">Browse and accept transport tasks posted by your manager.</div>
          </div>
        </Link>
        <Link to="/driver/my-trips" className="dlx-action-card">
          <div className="dlx-action-icon dlx-stat-icon-green"><TripIcon /></div>
          <div>
            <div className="dlx-action-title">Plan a Trip</div>
            <div className="dlx-action-desc">Go to My Trips and click Plan Trip on any accepted dispatch.</div>
          </div>
        </Link>
      </div>

    </DriverLayout>
  );
}
