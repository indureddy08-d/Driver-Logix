// ManagerSignup.jsx — /manager/signup
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import FileUploadField from "../components/FileUploadField";
import { managerSignup } from "../api/authApi";
import LocationAutocomplete from "../../components/LocationAutocomplete";

const INITIAL = {
  company_name: "", company_location: "", proof_document: null,
  manager_name: "", email: "", mobile: "", password: "", confirm_password: "",
};

function validate(f) {
  const e = {};
  if (!f.company_name.trim())     e.company_name     = "Company name is required.";
  if (!f.company_location.trim()) e.company_location = "Company location is required.";
  if (!f.manager_name.trim())     e.manager_name     = "Full name is required.";
  if (!f.email.trim())            e.email            = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (!f.mobile.trim())           e.mobile           = "Mobile number is required.";
  else if (!/^\d{10}$/.test(f.mobile.replace(/\s/g, ""))) e.mobile = "Enter a valid 10-digit number.";
  if (!f.password)                e.password         = "Password is required.";
  else if (f.password.length < 8) e.password         = "Minimum 8 characters required.";
  if (!f.confirm_password)        e.confirm_password = "Please confirm your password.";
  else if (f.password !== f.confirm_password) e.confirm_password = "Passwords do not match.";
  return e;
}

export default function ManagerSignup() {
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
      Object.entries(fields).forEach(([k, v]) => { if (v) fd.append(k, v); });
      const res = await managerSignup(fd);
      setSuccess(res.message);
    } catch (err) {
      setApiError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout variant="manager">
        <div className="auth-success-block">
          <div className="auth-success-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="auth-success-title">Request Submitted</h2>
          <p className="auth-success-msg">{success}</p>
          <p className="auth-success-note">Our team will review your company documents and activate your account within 1–2 business days.</p>
          <button className="auth-btn" onClick={() => navigate("/manager/login")}>Go to Sign In</button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="manager">
      <div className="auth-card-header">
        <h1 className="auth-card-title">CREATE ACCOUNT</h1>
        <p className="auth-card-subtitle">Sign up to get started with your company profile.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>

        <div className="auth-section-label">Company Verification</div>
        <InputField label="Company Name" name="company_name" value={fields.company_name}
          onChange={handleChange} placeholder="e.g. Shree Ganesh Transport Pvt. Ltd." error={errors.company_name} required />
        <div className="auth-field">
          <label className="auth-label" htmlFor="company_location">
            Company Location<span className="auth-required"> *</span>
          </label>
          <LocationAutocomplete
            id="company_location" name="company_location"
            value={fields.company_location} onChange={handleChange}
            placeholder="e.g. Mumbai, Maharashtra"
            className={`auth-input${errors.company_location ? " auth-input-error" : ""}`}
          />
          {errors.company_location && <span className="auth-field-error">{errors.company_location}</span>}
        </div>
        <FileUploadField label="Company Proof Document" name="proof_document"
          value={fields.proof_document} onChange={handleChange} error={errors.proof_document} />

        <div className="auth-section-label auth-section-label-mt">Manager Details</div>
        <InputField label="Full Name" name="manager_name" value={fields.manager_name}
          onChange={handleChange} placeholder="e.g. Rajesh Kumar" error={errors.manager_name} required />
        <InputField label="Email Address" name="email" type="email" value={fields.email}
          onChange={handleChange} placeholder="you@company.com" error={errors.email} required />
        <InputField label="Mobile Number" name="mobile" type="tel" value={fields.mobile}
          onChange={handleChange} placeholder="10-digit number" error={errors.mobile} required />

        <div className="auth-section-label auth-section-label-mt">Account Security</div>
        <PasswordField label="Password" name="password" value={fields.password}
          onChange={handleChange} placeholder="Minimum 8 characters" error={errors.password} required />
        <PasswordField label="Confirm Password" name="confirm_password" value={fields.confirm_password}
          onChange={handleChange} placeholder="Re-enter your password" error={errors.confirm_password} required />

        {apiError && <div className="auth-api-error">{apiError}</div>}

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <span className="auth-spin" /> : null}
          {loading ? "Creating account…" : "Sign up"}
        </button>

        <div className="auth-switch">
          Already have an account? <Link to="/manager/login" className="auth-link">Sign in</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
