import { useState } from "react";
import DriverLayout from "../../components/driver/DriverLayout";
import LocationAutocomplete from "../../components/LocationAutocomplete";

function getProfile() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}");
    return {
      full_name:        p.full_name        || "",
      email:            p.email            || "",
      mobile:           p.mobile           || "",
      current_location: p.current_location || "",
      license_number:   p.license_number   || "",
      experience_years: p.experience_years || "",
      vehicle_type:     p.vehicle_type     || "",
    };
  } catch { return {}; }
}

const VEHICLE_LABELS = {
  light_truck:     "Light Truck",
  medium_truck:    "Medium Truck",
  heavy_truck:     "Heavy Truck",
  trailer:         "Trailer",
  container_truck: "Container Truck",
};

const TABS = [
  { id: "personal", label: "Personal Info"    },
  { id: "license",  label: "Driving Licence"  },
];

export default function DriverProfile() {
  const [tab, setTab]         = useState("personal");
  const [data, setData]       = useState(getProfile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved]     = useState(false);

  const initials = data.full_name
    ? data.full_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "D";

  function handleChange(e) {
    const { name, value } = e.target;
    setData(p => ({ ...p, [name]: value }));
  }

  async function handleSave() {
    const stored = JSON.parse(localStorage.getItem("dlx_driver_profile") || "{}");
    localStorage.setItem("dlx_driver_profile", JSON.stringify({ ...stored, ...data }));
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const Field = ({ name, label, value }) => (
    <div className="dlx-info-item">
      <div className="dlx-info-label">{label}</div>
      {editing
        ? name === "current_location"
          ? <LocationAutocomplete name={name} value={value} onChange={handleChange} className="dlx-input" placeholder="e.g. Pune, Maharashtra" />
          : <input name={name} value={value} onChange={handleChange} className="dlx-input" />
        : <div className="dlx-info-value">{value || <span style={{ color: "#94a3b8", fontStyle: "italic" }}>Not provided</span>}</div>
      }
    </div>
  );

  return (
    <DriverLayout pageTitle="Profile" subtitle="Your personal and licence information">

      {/* Header */}
      <div className="dlx-profile-header">
        <div className="dlx-avatar">{initials}</div>
        <div>
          <div className="dlx-profile-name">{data.full_name || "Driver"}</div>
          <div className="dlx-profile-role">
            {VEHICLE_LABELS[data.vehicle_type] || "Truck Driver"} · {data.current_location || "—"}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
            <span className="dlx-badge dlx-badge-green">Active</span>
            <span className="dlx-badge dlx-badge-slate">{data.email}</span>
            {data.experience_years && (
              <span className="dlx-badge dlx-badge-blue">{data.experience_years} yrs exp.</span>
            )}
          </div>
        </div>
      </div>

      {saved && (
        <div style={{ background: "#dcfce7", border: "1px solid #86efac", borderRadius: 8, padding: "10px 16px", fontSize: 13, color: "#166534", marginBottom: 16 }}>
          Profile updated successfully.
        </div>
      )}

      {/* Tabs */}
      <div className="dlx-tabs">
        {TABS.map(t => (
          <button key={t.id} className={`dlx-tab ${tab === t.id ? "active" : ""}`}
            onClick={() => { setTab(t.id); setEditing(false); }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="dlx-card dlx-card-pad">

        {tab === "personal" && (
          <div className="dlx-info-grid">
            <Field name="full_name"        label="Full Name"        value={data.full_name} />
            <Field name="email"            label="Email Address"    value={data.email} />
            <Field name="mobile"           label="Mobile Number"    value={data.mobile} />
            <Field name="current_location" label="Current Location" value={data.current_location} />
          </div>
        )}

        {tab === "license" && (
          <div className="dlx-info-grid">
            <Field name="license_number"   label="Licence Number"    value={data.license_number} />
            <Field name="experience_years" label="Experience (Years)" value={data.experience_years} />
            <div className="dlx-info-item">
              <div className="dlx-info-label">Vehicle Type</div>
              <div className="dlx-info-value">
                {VEHICLE_LABELS[data.vehicle_type] || (
                  <span style={{ color: "#94a3b8", fontStyle: "italic" }}>Not provided</span>
                )}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24, paddingTop: 20, borderTop: "1px solid #f1f5f9" }}>
          {editing ? (
            <>
              <button className="dlx-btn dlx-btn-secondary" onClick={() => { setData(getProfile()); setEditing(false); }}>Cancel</button>
              <button className="dlx-btn dlx-btn-primary" onClick={handleSave}>Save Changes</button>
            </>
          ) : (
            <button className="dlx-btn dlx-btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
          )}
        </div>
      </div>

    </DriverLayout>
  );
}
