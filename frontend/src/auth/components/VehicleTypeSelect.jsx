// VehicleTypeSelect.jsx — clean vehicle type selector
const TYPES = [
  { value: "light_truck",     label: "Light Truck"     },
  { value: "medium_truck",    label: "Medium Truck"    },
  { value: "heavy_truck",     label: "Heavy Truck"     },
  { value: "trailer",         label: "Trailer"         },
  { value: "container_truck", label: "Container Truck" },
];

export default function VehicleTypeSelect({ value, onChange, error }) {
  return (
    <div className="auth-field">
      <label className="auth-label">Vehicle Type Preference<span className="auth-required"> *</span></label>
      <div className="vehicle-grid">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`vehicle-option${value === t.value ? " vehicle-option-active" : ""}`}
            onClick={() => onChange({ target: { name: "vehicle_type", value: t.value } })}
          >
            <span className="vehicle-label">{t.label}</span>
          </button>
        ))}
      </div>
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  );
}
