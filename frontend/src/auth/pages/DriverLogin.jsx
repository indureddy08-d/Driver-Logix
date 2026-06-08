// DriverLogin.jsx — /driver/login
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import DriverAuthLayout from "../components/DriverAuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import { driverLogin } from "../api/authApi";

function validate(f) {
  const e = {};
  if (!f.email.trim())  e.email    = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (!f.password)      e.password = "Password is required.";
  return e;
}

export default function DriverLogin() {
  const navigate = useNavigate();
  const [fields, setFields] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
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
      const res = await driverLogin(fields);
      localStorage.setItem("dlx_driver_token", res.token);
      navigate("/driver/dashboard");
    } catch (err) {
      setApiError(err.message || "Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DriverAuthLayout>
      <div className="auth-card-header">
        <h1 className="auth-card-title">WELCOME BACK !</h1>
        <p className="auth-card-subtitle">Welcome back! Please enter your details.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <InputField label="Email" name="email" type="email" value={fields.email}
          onChange={handleChange} placeholder="Enter your email" error={errors.email} required />
        <PasswordField label="Password" name="password" value={fields.password}
          onChange={handleChange} placeholder="Enter your password" error={errors.password} required />

        <div className="auth-extras-row">
          <label className="auth-remember">
            <input type="checkbox" name="remember" />
            <span>Remember me</span>
          </label>
          <Link to="/driver/forgot-password" className="auth-forgot-link">Forgot password</Link>
        </div>

        {apiError && <div className="auth-api-error">{apiError}</div>}

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <span className="auth-spin" /> : null}
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <div className="auth-switch">
          Don't have an account? <Link to="/driver/signup" className="auth-link">Sign up</Link>
        </div>
      </form>
    </DriverAuthLayout>
  );
}
