// DriverDutyLogs.jsx — /driver/duty-logs
import { useState, useEffect, useCallback } from "react";
import DriverLayout from "../../components/driver/DriverLayout";

const BASE_URL = "http://127.0.0.1:8000/api";

const STATUS_OPTIONS = [
  { value: "DRIVING",              label: "Driving",               color: "#2563eb", bg: "rgba(37,99,235,.1)"  },
  { value: "ON_DUTY_NOT_DRIVING",  label: "On Duty (Not Driving)", color: "#d97706", bg: "rgba(217,119,6,.1)"  },
  { value: "OFF_DUTY",             label: "Off Duty",              color: "#059669", bg: "rgba(5,150,105,.1)"  },
  { value: "SLEEPER_BERTH",        label: "Sleeper Berth",         color: "#7c3aed", bg: "rgba(124,58,237,.1)" },
];

function getStatusMeta(value) {
  return STATUS_OPTIONS.find(s => s.value === value) || STATUS_OPTIONS[0];
}

function getDriverEmail() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}");
    return p.email || "";
  } catch { return ""; }
}

function formatDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

function formatDuration(hours) {
  if (!hours && hours !== 0) return "—";
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// Local datetime string for datetime-local input (YYYY-MM-DDTHH:MM)
function toLocalInput(date) {
  const d = new Date(date);
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Convert local datetime-local value to ISO string
function toISO(localStr) {
  return new Date(localStr).toISOString();
}

const EMPTY_FORM = {
  status:     "DRIVING",
  start_time: "",
  end_time:   "",
  location:   "",
  remarks:    "",
};

export default function DriverDutyLogs() {
  const driverEmail = getDriverEmail();

  const [form, setForm]         = useState(EMPTY_FORM);
  const [errors, setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg]   = useState(null); // { type: "success"|"error", text }

  const [logs, setLogs]         = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError]     = useState("");

  // ── Fetch logs ──────────────────────────────────────────────────────────────
  const fetchLogs = useCallback(async () => {
    if (!driverEmail) return;
    setLogsLoading(true);
    setLogsError("");
    try {
      const res = await fetch(`${BASE_URL}/duty-logs/?driver_email=${encodeURIComponent(driverEmail)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to load logs.");
      setLogs(data.results || []);
    } catch (err) {
      setLogsError(err.message);
    } finally {
      setLogsLoading(false);
    }
  }, [driverEmail]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // ── Form handlers ───────────────────────────────────────────────────────────
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }));
    setSubmitMsg(null);
  }

  function validate() {
    const e = {};
    if (!form.status)     e.status     = "Status is required.";
    if (!form.start_time) e.start_time = "Start time is required.";
    if (!form.end_time)   e.end_time   = "End time is required.";
    if (form.start_time && form.end_time && new Date(form.end_time) <= new Date(form.start_time)) {
      e.end_time = "End time must be after start time.";
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitMsg(null);
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const payload = {
        driver_email: driverEmail,
        status:       form.status,
        start_time:   toISO(form.start_time),
        end_time:     toISO(form.end_time),
        location:     form.location.trim(),
        remarks:      form.remarks.trim(),
      };
      const res = await fetch(`${BASE_URL}/duty-logs/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = typeof data?.detail === "string"
          ? data.detail
          : Object.values(data?.detail || {}).flat().join(" ");
        throw new Error(msg || "Failed to save log.");
      }
      setSubmitMsg({ type: "success", text: "Duty log saved successfully." });
      setForm(EMPTY_FORM);
      setErrors({});
      fetchLogs();
    } catch (err) {
      setSubmitMsg({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  // ── Cycle summary from logs ─────────────────────────────────────────────────
  const cycleStatuses = new Set(["DRIVING", "ON_DUTY_NOT_DRIVING"]);
  const eightDaysAgo  = Date.now() - 8 * 24 * 60 * 60 * 1000;
  const cycleHours    = logs
    .filter(l => cycleStatuses.has(l.status) && new Date(l.start_time).getTime() >= eightDaysAgo)
    .reduce((sum, l) => sum + (l.duration_hours || 0), 0);
  const cycleRemaining = Math.max(0, 70 - cycleHours);

  // ── No email guard ──────────────────────────────────────────────────────────
  if (!driverEmail) {
    return (
      <DriverLayout pageTitle="Duty Logs" subtitle="Log your HOS duty status periods">
        <div className="dlx-empty">
          <div className="dlx-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div className="dlx-empty-title">Profile Not Found</div>
          <div className="dlx-empty-desc">Please complete your driver profile before logging duty status.</div>
        </div>
      </DriverLayout>
    );
  }

  return (
    <DriverLayout pageTitle="Duty Logs" subtitle="Log your HOS duty status periods">

      {/* ── Cycle summary bar ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Cycle Hours Used (8 days)", value: `${cycleHours.toFixed(1)}h`, color: "#2563eb", bg: "rgba(37,99,235,.08)" },
          { label: "Cycle Hours Remaining",     value: `${cycleRemaining.toFixed(1)}h`, color: cycleRemaining < 10 ? "#dc2626" : "#059669", bg: cycleRemaining < 10 ? "rgba(220,38,38,.08)" : "rgba(5,150,105,.08)" },
          { label: "Cycle Limit",               value: "70h / 8 days", color: "#64748b", bg: "#f8fafc" },
        ].map(s => (
          <div key={s.label} className="dlx-card dlx-card-pad" style={{ background: s.bg, border: `1px solid ${s.color}22` }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, letterSpacing: "-.5px" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: 24, alignItems: "start" }}>

        {/* ── Add Duty Log Form ── */}
        <div className="dlx-card dlx-card-pad">
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginBottom: 18 }}>
            Add Duty Log Entry
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Status */}
            <div className="dlx-form-field">
              <label className="dlx-label">Duty Status <span style={{ color: "#dc2626" }}>*</span></label>
              <select name="status" value={form.status} onChange={handleChange}
                className={`dlx-select${errors.status ? " error" : ""}`}>
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              {errors.status && <span className="dlx-error-text">{errors.status}</span>}
              {/* Status colour pill preview */}
              {form.status && (() => {
                const m = getStatusMeta(form.status);
                return (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 4,
                    fontSize: 11, fontWeight: 600, color: m.color, background: m.bg,
                    borderRadius: 20, padding: "2px 10px", width: "fit-content" }}>
                    {m.label}
                  </span>
                );
              })()}
            </div>

            {/* Start time */}
            <div className="dlx-form-field">
              <label className="dlx-label">Start Time <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="datetime-local" name="start_time" value={form.start_time}
                onChange={handleChange}
                className={`dlx-input${errors.start_time ? " error" : ""}`} />
              {errors.start_time && <span className="dlx-error-text">{errors.start_time}</span>}
            </div>

            {/* End time */}
            <div className="dlx-form-field">
              <label className="dlx-label">End Time <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="datetime-local" name="end_time" value={form.end_time}
                onChange={handleChange}
                className={`dlx-input${errors.end_time ? " error" : ""}`} />
              {errors.end_time && <span className="dlx-error-text">{errors.end_time}</span>}
            </div>

            {/* Location */}
            <div className="dlx-form-field">
              <label className="dlx-label">Location <span style={{ fontSize: 11, fontWeight: 400, color: "#94a3b8" }}>(optional)</span></label>
              <input type="text" name="location" value={form.location}
                onChange={handleChange} placeholder="e.g. Mumbai, Maharashtra"
                className="dlx-input" />
            </div>

            {/* Remarks */}
            <div className="dlx-form-field">
              <label className="dlx-label">Remarks <span style={{ fontSize: 11, fontWeight: 400, color: "#94a3b8" }}>(optional)</span></label>
              <textarea name="remarks" value={form.remarks} onChange={handleChange}
                placeholder="e.g. Mandatory 30-min break at highway rest stop"
                className="dlx-textarea" rows={2} />
            </div>

            {/* Submit message */}
            {submitMsg && (
              <div style={{
                padding: "10px 13px", borderRadius: 7, fontSize: 13,
                background: submitMsg.type === "success" ? "rgba(5,150,105,.08)" : "rgba(220,38,38,.07)",
                border: `1px solid ${submitMsg.type === "success" ? "rgba(5,150,105,.2)" : "rgba(220,38,38,.2)"}`,
                color: submitMsg.type === "success" ? "#059669" : "#dc2626",
                fontWeight: 500,
              }}>
                {submitMsg.text}
              </div>
            )}

            <button type="submit" className="dlx-btn dlx-btn-primary dlx-btn-lg"
              disabled={submitting} style={{ marginTop: 4 }}>
              {submitting
                ? <><span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin .7s linear infinite" }} /> Saving…</>
                : "Save Duty Log"}
            </button>

          </form>
        </div>

        {/* ── Log History ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>
            Duty Log History
          </div>

          {logsLoading && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8", fontSize: 13 }}>
              Loading logs…
            </div>
          )}

          {logsError && (
            <div style={{ padding: "12px 16px", background: "rgba(220,38,38,.07)", border: "1px solid rgba(220,38,38,.2)", borderRadius: 8, fontSize: 13, color: "#dc2626" }}>
              {logsError}
            </div>
          )}

          {!logsLoading && !logsError && logs.length === 0 && (
            <div className="dlx-empty" style={{ padding: "48px 24px" }}>
              <div className="dlx-empty-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div className="dlx-empty-title">No Duty Logs Yet</div>
              <div className="dlx-empty-desc">Add your first duty log entry using the form.</div>
            </div>
          )}

          {!logsLoading && logs.length > 0 && (
            <div className="dlx-table-card">
              {/* Table head */}
              <div className="dlx-table-head"
                style={{ gridTemplateColumns: "1.4fr 1fr 1fr .8fr 1.2fr" }}>
                <span>Status</span>
                <span>Start</span>
                <span>End</span>
                <span>Duration</span>
                <span>Location</span>
              </div>

              {logs.map(log => {
                const meta = getStatusMeta(log.status);
                return (
                  <div key={log.id} className="dlx-table-row"
                    style={{ gridTemplateColumns: "1.4fr 1fr 1fr .8fr 1.2fr" }}>

                    {/* Status badge */}
                    <span>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        fontSize: 11, fontWeight: 600, color: meta.color,
                        background: meta.bg, borderRadius: 20, padding: "2px 10px",
                      }}>
                        {meta.label}
                      </span>
                    </span>

                    <span style={{ fontSize: 12, color: "#475569" }}>
                      {formatDateTime(log.start_time)}
                    </span>

                    <span style={{ fontSize: 12, color: "#475569" }}>
                      {formatDateTime(log.end_time)}
                    </span>

                    <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                      {formatDuration(log.duration_hours)}
                    </span>

                    <span style={{ fontSize: 12, color: "#64748b" }}>
                      {log.location || <span style={{ color: "#cbd5e1" }}>—</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </DriverLayout>
  );
}
