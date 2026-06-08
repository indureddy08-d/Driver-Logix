// DriverSignup.jsx — /driver/signup
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import DriverAuthLayout from "../components/DriverAuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import LicenseUploadField from "../components/LicenseUploadField";
import VehicleTypeSelect from "../components/VehicleTypeSelect";
import { driverSignup } from "../api/authApi";
import LocationAutocomplete from "../../components/LocationAutocomplete";

const INITIAL = {
  full_name: "", email: "", mobile: "", current_location: "",
  license_number: "", license_document: null,
  experience_years: "", vehicle_type: "",
  password: "", confirm_password: "",
};

function validate(f) {
  const e = {};
  if (!f.full_name.trim())         e.full_name         = "Full name is required.";
  if (!f.email.trim())             e.email             = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (!f.mobile.trim())            e.mobile            = "Mobile number is required.";
  else if (!/^\d{10}$/.test(f.mobile.replace(/\s/g, ""))) e.mobile = "Enter a valid 10-digit number.";
  if (!f.current_location.trim())  e.current_location  = "Current location is required.";
  if (!f.license_number.trim())    e.license_number    = "License number is required.";
  if (f.experience_years === "")   e.experience_years  = "Experience is required.";
  else if (Number(f.experience_years) < 0) e.experience_years = "Cannot be negative.";
  if (!f.vehicle_type)             e.vehicle_type      = "Please select a vehicle type.";
  if (!f.password)                 e.password          = "Password is required.";
  else if (f.password.length < 8)  e.password          = "Minimum 8 characters required.";
  if (!f.confirm_password)         e.confirm_password  = "Please confirm your password.";
  else if (f.password !== f.confirm_password) e.confirm_password = "Passwords do not match.";
  return e;
}

export default function DriverSignup() {
  const navigate = useNavigate();
  const [fields, setFields] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [apiError, setApiError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setFields(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    const errs = validate(fields);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(fields).forEach(([k, v]) => { if (v !== null && v !== "") fd.append(k, v); });
      const res = await driverSignup(fd);
      setSuccess(res.message);
    } catch (err) {
      setApiError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <DriverAuthLayout>
        <div className="auth-success-block">
          <div className="auth-success-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="auth-success-title">Application Submitted</h2>
          <p className="auth-success-msg">{success}</p>
          <p className="auth-success-note">Our team will verify your driving license and activate your account within 1–2 business days.</p>
          <button className="auth-btn" onClick={() => navigate("/driver/login")}>Go to Sign In</button>
        </div>
      </DriverAuthLayout>
    );
  }

  return (
    <DriverAuthLayout>
      <div className="auth-card-header">
        <h1 className="auth-card-title">CREATE ACCOUNT</h1>
        <p className="auth-card-subtitle">Sign up to get started with your driver profile.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>

        <div className="auth-section-label">Personal Details</div>
        <InputField label="Full Name" name="full_name" value={fields.full_name}
          onChange={handleChange} placeholder="e.g. Rajesh Kumar" error={errors.full_name} required />
        <InputField label="Email Address" name="email" type="email" value={fields.email}
          onChange={handleChange} placeholder="you@email.com" error={errors.email} required />
        <InputField label="Mobile Number" name="mobile" type="tel" value={fields.mobile}
          onChange={handleChange} placeholder="10-digit mobile number" error={errors.mobile} required />
        <div className="auth-field">
          <label className="auth-label" htmlFor="current_location">
            Current Location<span className="auth-required"> *</span>
          </label>
          <LocationAutocomplete
            id="current_location" name="current_location"
            value={fields.current_location} onChange={handleChange}
            placeholder="e.g. Pune, Maharashtra"
            className={`auth-input${errors.current_location ? " auth-input-error" : ""}`}
          />
          {errors.current_location && <span className="auth-field-error">{errors.current_location}</span>}
        </div>

        <div className="auth-section-label auth-section-label-mt">License Verification</div>
        <InputField label="Driving License Number" name="license_number" value={fields.license_number}
          onChange={handleChange} placeholder="e.g. MH12-20150034567" error={errors.license_number} required />
        <LicenseUploadField value={fields.license_document} onChange={handleChange}
          error={errors.license_document} optional />
        <InputField label="Experience (Years)" name="experience_years" type="number"
          value={fields.experience_years} onChange={handleChange}
          placeholder="e.g. 5" error={errors.experience_years} required />
        <VehicleTypeSelect value={fields.vehicle_type} onChange={handleChange} error={errors.vehicle_type} />

        <div className="auth-section-label auth-section-label-mt">Account Security</div>
        <PasswordField label="Password" name="password" value={fields.password}
          onChange={handleChange} placeholder="Minimum 8 characters" error={errors.password} required />
        <PasswordField label="Confirm Password" name="confirm_password" value={fields.confirm_password}
          onChange={handleChange} placeholder="Re-enter your password" error={errors.confirm_password} required />

        {apiError && <div className="auth-api-error">{apiError}</div>}

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <span className="auth-spin" /> : null}
          {loading ? "Creating profile…" : "Sign up"}
        </button>

        <div className="auth-switch">
          Already have an account? <Link to="/driver/login" className="auth-link">Sign in</Link>
        </div>
      </form>
    </DriverAuthLayout>
  );
}
