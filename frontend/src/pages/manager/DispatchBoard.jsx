import { useState } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import { postDispatch } from "../../utils/dispatchStore";
import LocationAutocomplete from "../../components/LocationAutocomplete";

// Read manager's registered company info from localStorage
function getManagerCompany() {
  try {
    const p = JSON.parse(localStorage.getItem("dlx_manager_profile") || "{}");
    return {
      name:     p.company_name     || "",
      location: p.company_location || "",
    };
  } catch { return { name: "", location: "" }; }
}

function getInitialForm() {
  const company = getManagerCompany();
  return {
    companyName:          company.name,
    companyLocation:      company.location,
    pickupLocation: "", dropoffLocation: "",
    pickupDate: "", pickupTime: "", expectedDeliveryDate: "",
    cargoType: "", cargoWeight: "", vehicleTypeRequired: "",
    specialInstructions: "",
    minimumExperience: "", licenseTypeRequired: "",
    eldRequired: false,
  };
}

const VEHICLE_TYPES = ["Tata 407 (Mini Truck)", "Tata Ace", "Closed Body Truck", "Flatbed Truck", "Refrigerated Truck", "Semi-Trailer", "Tanker", "Container Truck", "Tipper"];
const LICENSE_TYPES = ["Light Motor Vehicle (LMV)", "Heavy Motor Vehicle (HMV)", "Heavy Goods Vehicle (HGV)", "Transport Vehicle"];
const CARGO_TYPES   = ["FMCG Goods", "Refrigerated Goods", "Hazardous Materials", "Oversized Load", "Perishable Goods", "Electronics", "Building Materials", "Automotive Parts", "Textiles", "Other"];

// Defined outside component so React doesn't remount on every render
function Field({ name, label, placeholder, type = "text", full, value, onChange, error }) {
  return (
    <div className={`dlx-form-field${full ? " full" : ""}`}>
      <label className="dlx-label">{label}</label>
      <input name={name} type={type} value={value} onChange={onChange}
        placeholder={placeholder}
        className={`dlx-input${error ? " error" : ""}`} />
      {error && <span className="dlx-error-text">{error}</span>}
    </div>
  );
}

function SelectField({ name, label, options, value, onChange, error }) {
  return (
    <div className="dlx-form-field">
      <label className="dlx-label">{label}</label>
      <select name={name} value={value} onChange={onChange}
        className={`dlx-select${error ? " error" : ""}`}>
        <option value="">Select…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <span className="dlx-error-text">{error}</span>}
    </div>
  );
}

export default function DispatchBoard() {
  const [form, setForm]       = useState(getInitialForm);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  function validate() {
    const e = {};
    if (!form.companyName.trim())         e.companyName         = "Required";
    if (!form.companyLocation.trim())     e.companyLocation     = "Required";
    if (!form.pickupLocation.trim())      e.pickupLocation      = "Required";
    if (!form.dropoffLocation.trim())     e.dropoffLocation     = "Required";
    if (!form.pickupDate)                 e.pickupDate          = "Required";
    if (!form.pickupTime)                 e.pickupTime          = "Required";
    if (!form.expectedDeliveryDate)       e.expectedDeliveryDate = "Required";
    if (!form.cargoType)                  e.cargoType           = "Required";
    if (!form.cargoWeight.trim())         e.cargoWeight         = "Required";
    if (!form.vehicleTypeRequired)        e.vehicleTypeRequired = "Required";
    if (!form.minimumExperience)          e.minimumExperience   = "Required";
    if (!form.licenseTypeRequired)        e.licenseTypeRequired = "Required";
    return e;
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    postDispatch(form);
    setSuccess("Dispatch posted. Drivers can now view and accept this task.");
    setForm(getInitialForm()); setErrors({});
    setLoading(false);
  }

  if (success) {
    return (
      <ManagerLayout pageTitle="Dispatch Board" subtitle="Post transport tasks for your drivers">
        <div className="dlx-empty">
          <div className="dlx-empty-icon" style={{ background: "#dcfce7", color: "#059669" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div className="dlx-empty-title">Dispatch Posted!</div>
          <div className="dlx-empty-desc">{success}</div>
          <button className="dlx-btn dlx-btn-primary dlx-btn-lg" onClick={() => setSuccess("")}>Post Another</button>
        </div>
      </ManagerLayout>
    );
  }

  const f = (name, label, placeholder, type, full) => (
    <Field name={name} label={label} placeholder={placeholder} type={type}
      full={full} value={form[name]} onChange={handleChange} error={errors[name]} />
  );
  const s = (name, label, options) => (
    <SelectField name={name} label={label} options={options}
      value={form[name]} onChange={handleChange} error={errors[name]} />
  );

  return (
    <ManagerLayout pageTitle="Dispatch Board" subtitle="Post a new transport task for your drivers">
      <form onSubmit={handleSubmit}>

        <div className="dlx-form-section">
          <div className="dlx-form-section-title">Company Information</div>
          <div className="dlx-form-section-desc">Pre-filled from your registered account</div>
          <div className="dlx-form-grid">

            {/* Company Name — dropdown pre-filled from profile */}
            <div className="dlx-form-field">
              <label className="dlx-label">Company Name</label>
              <select name="companyName" value={form.companyName} onChange={handleChange}
                className={`dlx-select${errors.companyName ? " error" : ""}`}>
                {form.companyName
                  ? <option value={form.companyName}>{form.companyName}</option>
                  : <option value="">No company registered — update your profile</option>
                }
              </select>
              {errors.companyName && <span className="dlx-error-text">{errors.companyName}</span>}
            </div>

            {/* Company Location — dropdown pre-filled from profile */}
            <div className="dlx-form-field">
              <label className="dlx-label">Company Location</label>
              <select name="companyLocation" value={form.companyLocation} onChange={handleChange}
                className={`dlx-select${errors.companyLocation ? " error" : ""}`}>
                {form.companyLocation
                  ? <option value={form.companyLocation}>{form.companyLocation}</option>
                  : <option value="">No location registered — update your profile</option>
                }
              </select>
              {errors.companyLocation && <span className="dlx-error-text">{errors.companyLocation}</span>}
            </div>

          </div>
        </div>

        <div className="dlx-form-section">
          <div className="dlx-form-section-title">Task Details</div>
          <div className="dlx-form-section-desc">Pickup, delivery, and cargo information</div>
          <div className="dlx-form-grid">
            <div className="dlx-form-field">
              <label className="dlx-label">Pickup Location</label>
              <LocationAutocomplete
                name="pickupLocation" value={form.pickupLocation}
                placeholder="e.g. Pune, Maharashtra"
                className={`dlx-input${errors.pickupLocation ? " error" : ""}`}
                onChange={handleChange}
              />
              {errors.pickupLocation && <span className="dlx-error-text">{errors.pickupLocation}</span>}
            </div>
            <div className="dlx-form-field">
              <label className="dlx-label">Dropoff Location</label>
              <LocationAutocomplete
                name="dropoffLocation" value={form.dropoffLocation}
                placeholder="e.g. New Delhi"
                className={`dlx-input${errors.dropoffLocation ? " error" : ""}`}
                onChange={handleChange}
              />
              {errors.dropoffLocation && <span className="dlx-error-text">{errors.dropoffLocation}</span>}
            </div>
            {f("pickupDate",           "Pickup Date",           "",    "date")}
            {f("pickupTime",           "Pickup Time",           "",    "time")}
            {f("expectedDeliveryDate", "Expected Delivery",     "",    "date")}
            {s("cargoType",            "Cargo Type",            CARGO_TYPES)}
            {f("cargoWeight",          "Cargo Weight",          "e.g. 2000 kg")}
            {s("vehicleTypeRequired",  "Vehicle Type Required", VEHICLE_TYPES)}
            <div className="dlx-form-field full">
              <label className="dlx-label">Special Instructions</label>
              <textarea name="specialInstructions" value={form.specialInstructions} onChange={handleChange}
                className="dlx-textarea" placeholder="Any special handling, delivery notes…" />
            </div>
          </div>
        </div>

        <div className="dlx-form-section">
          <div className="dlx-form-section-title">Driver Requirements</div>
          <div className="dlx-form-section-desc">Experience and qualifications needed</div>
          <div className="dlx-form-grid">
            <div className="dlx-form-field">
              <label className="dlx-label">Minimum Experience</label>
              <select name="minimumExperience" value={form.minimumExperience} onChange={handleChange}
                className={`dlx-select${errors.minimumExperience ? " error" : ""}`}>
                <option value="">Select…</option>
                {["0–1 years","1–2 years","2–5 years","5+ years"].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              {errors.minimumExperience && <span className="dlx-error-text">{errors.minimumExperience}</span>}
            </div>
            {s("licenseTypeRequired", "Licence Type Required", LICENSE_TYPES)}
            <div className="dlx-form-field full">
              <label className="dlx-checkbox-row">
                <input type="checkbox" name="eldRequired" checked={form.eldRequired} onChange={handleChange} />
                ELD / HOS Compliance Required
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
          <button type="submit" className="dlx-btn dlx-btn-primary dlx-btn-lg" disabled={loading}>
            {loading ? "Posting…" : "Post Dispatch"}
          </button>
        </div>

      </form>
    </ManagerLayout>
  );
}
