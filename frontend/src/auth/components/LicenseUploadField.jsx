// LicenseUploadField.jsx — driving license document upload
import { useRef } from "react";

const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export default function LicenseUploadField({ value, onChange, error, optional }) {
  const ref = useRef(null);

  function handleChange(e) {
    onChange({ target: { name: "license_document", value: e.target.files[0] || null } });
  }

  return (
    <div className="auth-field">
      <label className="auth-label">
        Driving License Document
        {optional
          ? <span style={{ color: "var(--auth-gray-400)", fontWeight: 400 }}> (Optional)</span>
          : <span className="auth-required"> *</span>}
      </label>
      <div
        className={`auth-upload-box${value ? " auth-upload-filled" : ""}${error ? " auth-upload-error" : ""}`}
        onClick={() => ref.current.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload driving license document"
        onKeyDown={(e) => e.key === "Enter" && ref.current.click()}
      >
        <input ref={ref} type="file" name="license_document" accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleChange} style={{ display: "none" }} />
        {value ? (
          <>
            <span className="auth-upload-icon-done"><FileIcon /></span>
            <span className="auth-upload-filename">{value.name}</span>
            <span className="auth-upload-change">Change file</span>
          </>
        ) : (
          <>
            <span className="auth-upload-icon"><UploadIcon /></span>
            <span className="auth-upload-text">Upload license document</span>
            <span className="auth-upload-hint">PDF, JPG or PNG — front side of your valid driving license</span>
          </>
        )}
      </div>
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  );
}
