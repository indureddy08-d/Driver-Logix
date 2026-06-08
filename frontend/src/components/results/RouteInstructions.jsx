// RouteInstructions.jsx — clean professional route instructions

function sanitize(text) {
  if (!text) return "";
  return text
    .replace(/[\u2013\u2014]/g, " - ")
    .replace(/\u00e2\u20ac[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/\u00e2\u20ac\u2122/g, "'")
    .replace(/\u00e2\u20ac[\u2013\u2014]/g, " - ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function classifyInstruction(instruction) {
  const t = instruction.toLowerCase();
  if (t.includes("pre-trip") || t.includes("inspection")) return "inspection";
  if (t.includes("sleeper"))                               return "sleeper";
  if (t.includes("break") || t.includes("off-duty"))      return "break";
  if (t.includes("fuel"))                                  return "fuel";
  if (t.includes("arrive at pickup"))                      return "pickup";
  if (t.includes("dropoff") || t.includes("arrive at dropoff")) return "dropoff";
  if (t.includes("depart") && t.includes("loaded"))       return "loaded";
  return "drive";
}

const TYPE = {
  drive:      { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", dot: "#2563eb",  label: "DRIVE"      },
  loaded:     { color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc", dot: "#0369a1",  label: "LOADED RUN" },
  pickup:     { color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc", dot: "#0369a1",  label: "PICKUP"     },
  dropoff:    { color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", dot: "#059669",  label: "DROPOFF"    },
  inspection: { color: "#6366f1", bg: "#eef2ff", border: "#a5b4fc", dot: "#6366f1",  label: "INSPECTION" },
  break:      { color: "#d97706", bg: "#fffbeb", border: "#fcd34d", dot: "#d97706",  label: "BREAK"      },
  sleeper:    { color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", dot: "#7c3aed",  label: "REST"       },
  fuel:       { color: "#dc2626", bg: "#fef2f2", border: "#fca5a5", dot: "#dc2626",  label: "FUEL"       },
};

const COMPLIANCE = new Set(["break", "sleeper", "fuel"]);

function parseDetails(details) {
  if (!details) return { daytimes: [], distances: [], durations: [], prose: "" };
  const clean     = sanitize(details);
  const daytimes  = [...clean.matchAll(/Day\s+\d+,\s+\d{2}:\d{2}/g)].map(m => m[0]);
  const distances = [...clean.matchAll(/[\d,]+(?:\.\d+)?\s+mi\b/g)].map(m => m[0]);
  const durations = [...clean.matchAll(/\b(\d+h(?:\s+\d+m)?|\d+m)(?!\s*i)/g)].map(m => m[1]);
  const cfrMatch  = clean.match(/\(49 CFR [^)]+\)/);
  const cfr       = cfrMatch ? cfrMatch[0] : null;
  const prose     = cfr ? clean.replace(cfr, "").trim() : clean;
  const hasTokens = daytimes.length + distances.length + durations.length > 0;
  return { daytimes, distances, durations, prose: hasTokens && !COMPLIANCE.has("") ? prose : prose, cfr, hasTokens };
}

function StepRow({ item, isLast }) {
  const type = classifyInstruction(item.instruction);
  const cfg  = TYPE[type];
  const isCompliance = COMPLIANCE.has(type);
  const { daytimes, distances, durations, prose, cfr, hasTokens } = parseDetails(item.details);
  const showProse = prose && (!hasTokens || isCompliance);

  return (
    <div style={{ display: "flex", gap: 16, paddingBottom: isLast ? 0 : 20 }}>

      {/* Left: step indicator */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 32 }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%",
          background: cfg.bg, border: `2px solid ${cfg.border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 800, color: cfg.color, flexShrink: 0,
        }}>
          {item.step}
        </div>
        {!isLast && (
          <div style={{ width: 2, flex: 1, minHeight: 16, background: "#f1f5f9", marginTop: 4 }} />
        )}
      </div>

      {/* Right: content */}
      <div style={{ flex: 1, paddingTop: 4, paddingBottom: isLast ? 0 : 4 }}>

        {/* Type label */}
        <div style={{
          fontSize: 10, fontWeight: 700, color: cfg.color,
          letterSpacing: ".8px", marginBottom: 4,
        }}>
          {cfg.label}
        </div>

        {/* Instruction */}
        <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", lineHeight: 1.4, marginBottom: hasTokens || showProse ? 8 : 0 }}>
          {sanitize(item.instruction)}
        </div>

        {/* Tokens row */}
        {hasTokens && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: showProse ? 8 : 0 }}>
            {daytimes.map((v, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 700, color: cfg.color,
                background: cfg.bg, border: `1px solid ${cfg.border}`,
                padding: "3px 10px", borderRadius: 20,
              }}>{v}</span>
            ))}
            {distances.map((v, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 600, color: "#334155",
                background: "#f8fafc", border: "1px solid #e2e8f0",
                padding: "3px 10px", borderRadius: 20,
              }}>{v}</span>
            ))}
            {durations.map((v, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 600, color: "#334155",
                background: "#f8fafc", border: "1px solid #e2e8f0",
                padding: "3px 10px", borderRadius: 20,
              }}>{v}</span>
            ))}
          </div>
        )}

        {/* Compliance prose */}
        {showProse && (
          <div style={{
            fontSize: 12, color: "#475569", lineHeight: 1.65,
            background: cfg.bg, border: `1px solid ${cfg.border}`,
            borderRadius: 8, padding: "10px 14px",
          }}>
            {prose}
            {cfr && <span style={{ fontSize: 11, color: "#94a3b8", fontStyle: "italic", marginLeft: 6 }}>{cfr}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RouteInstructions({ instructions }) {
  if (!instructions?.length) {
    return (
      <div style={{ padding: "48px 0", textAlign: "center", fontSize: 13, color: "#94a3b8" }}>
        Plan a trip to see step-by-step driving instructions here.
      </div>
    );
  }

  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "24px" }}>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 20, paddingBottom: 14, borderBottom: "1px solid #f1f5f9",
      }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>Route Instructions</span>
        <span style={{
          fontSize: 11, fontWeight: 600, color: "#64748b",
          background: "#f1f5f9", padding: "3px 10px", borderRadius: 20,
        }}>
          {instructions.length} steps
        </span>
      </div>

      {/* Steps */}
      {instructions.map((item, idx) => (
        <StepRow
          key={item.step}
          item={item}
          isLast={idx === instructions.length - 1}
        />
      ))}
    </div>
  );
}
