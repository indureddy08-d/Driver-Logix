// PasswordField.jsx — password input with visibility toggle
import { useState } from "react";

const EyeIcon = ({ off }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {off ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    )}
  </svg>
);

export default function PasswordField({ label, name, value, onChange, placeholder, error, required }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={name}>
        {label}{required && <span className="auth-required"> *</span>}
      </label>
      <div className="auth-input-wrap">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`auth-input auth-input-padded${error ? " auth-input-error" : ""}`}
          autoComplete={name === "password" ? "current-password" : "new-password"}
        />
        <button type="button" className="auth-eye-btn" onClick={() => setVisible(v => !v)}
          aria-label={visible ? "Hide password" : "Show password"}>
          <EyeIcon off={visible} />
        </button>
      </div>
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  );
}
