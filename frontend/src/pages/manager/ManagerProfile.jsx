import { useState } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import LocationAutocomplete from "../../components/LocationAutocomplete";

function getProfile() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_manager_profile") || "{}");
    return {
      manager_name:     p.manager_name     || "",
      email:            p.email            || "",
      mobile:           p.mobile           || "",
      company_name:     p.company_name     || "",
      company_location: p.company_location || "",
    };
  } catch { return {}; }
}

const TABS = [
  { id: "personal", label: "Personal Info"   },
  { id: "company",  label: "Company Details" },
];

export default function ManagerProfile() {
  const [tab, setTab]         = useState("personal");
  const [data, setData]       = useState(getProfile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved]     = useState(false);

  const initials = data.manager_name
    ? data.manager_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "M";

  function handleChange(e) {
    const { name, value } = e.target;
    setData(p => ({ ...p, [name]: value }));
  }

  async function handleSave() {
    // Merge updated fields back into stored profile
    const stored = JSON.parse(localStorage.getItem("dlx_manager_profile") || "{}");
    localStorage.setItem("dlx_manager_profile", JSON.stringify({ ...stored, ...data }));
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const Field = ({ name, label, value }) => (
    <div className="dlx-info-item">
      <div className="dlx-info-label">{label}</div>
      {editing
        ? name === "company_location"
          ? <LocationAutocomplete name={name} value={value} onChange={handleChange} className="dlx-input" placeholder="e.g. Mumbai, Maharashtra" />
          : <input name={name} value={value} onChange={handleChange} className="dlx-input" />
        : <div className="dlx-info-value">{value || <span style={{ color: "#94a3b8", fontStyle: "italic" }}>Not provided</span>}</div>
      }
    </div>
  );

  return (
    <ManagerLayout pageTitle="Profile" subtitle="Your account and company information">

      {/* Header card */}
      <div className="dlx-profile-header">
        <div className="dlx-avatar">{initials}</div>
        <div>
          <div className="dlx-profile-name">{data.manager_name || "Manager"}</div>
          <div className="dlx-profile-role">Fleet Manager · {data.company_name || "—"}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <span className="dlx-badge dlx-badge-blue">Manager</span>
            <span className="dlx-badge dlx-badge-slate">{data.email}</span>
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
            <Field name="manager_name" label="Full Name"    value={data.manager_name} />
            <Field name="email"        label="Email Address" value={data.email} />
            <Field name="mobile"       label="Mobile Number" value={data.mobile} />
          </div>
        )}

        {tab === "company" && (
          <div className="dlx-info-grid">
            <Field name="company_name"     label="Company Name"     value={data.company_name} />
            <Field name="company_location" label="Company Location" value={data.company_location} />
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

    </ManagerLayout>
  );
}
