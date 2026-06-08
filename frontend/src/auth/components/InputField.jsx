// InputField.jsx — clean labeled input
export default function InputField({ label, name, type = "text", value, onChange, placeholder, error, required }) {
  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={name}>
        {label}{required && <span className="auth-required"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`auth-input${error ? " auth-input-error" : ""}`}
        autoComplete={type === "email" ? "email" : "off"}
      />
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  );
}
