import { useState, useEffect, useRef, useCallback } from "react";
import INDIAN_CITIES from "../utils/indianCities";

/**
 * LocationAutocomplete
 * Instant prefix-filtered dropdown from a local Indian cities list.
 * Falls back to Nominatim API for queries that don't match locally.
 *
 * Props mirror a plain <input>:
 *   id, name, value, placeholder, className, required
 *   onChange(e)  — synthetic event, works with any existing handler
 */
export default function LocationAutocomplete({
  id, name, value, placeholder, className, required, onChange,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen]               = useState(false);
  const [activeIdx, setActiveIdx]     = useState(-1);
  const [fetching, setFetching]       = useState(false);
  const wrapRef    = useRef(null);
  const apiTimer   = useRef(null);

  // ── Filter local dataset instantly on every keystroke ───────────────────────
  function filterLocal(query) {
    if (!query || query.trim().length < 1) return [];
    const q = query.trim().toLowerCase();
    return INDIAN_CITIES.filter(city =>
      city.toLowerCase().startsWith(q) ||
      city.toLowerCase().split(",")[0].trim().startsWith(q)
    ).slice(0, 8);
  }

  // ── Fetch from Nominatim when local gives < 2 results ───────────────────────
  const fetchRemote = useCallback(async (query) => {
    if (query.trim().length < 3) return;
    setFetching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(query + ", India")}&format=json&addressdetails=1&limit=6&countrycodes=in`;
      const res  = await fetch(url, { headers: { "Accept-Language": "en" } });
      const data = await res.json();
      const seen = new Set();
      const items = [];
      for (const r of data) {
        const a     = r.address || {};
        const city  = a.city || a.town || a.municipality || a.district || a.county || "";
        const state = a.state || "";
        const label = city && state
          ? `${city}, ${state}`
          : r.display_name.split(",").slice(0, 2).join(",").trim();
        if (label && !seen.has(label)) { seen.add(label); items.push(label); }
      }
      if (items.length > 0) {
        setSuggestions(items);
        setOpen(true);
        setActiveIdx(-1);
      }
    } catch { /* silent */ }
    finally { setFetching(false); }
  }, []);

  // ── Run on every value change ────────────────────────────────────────────────
  useEffect(() => {
    clearTimeout(apiTimer.current);
    const local = filterLocal(value);
    if (local.length > 0) {
      setSuggestions(local);
      setOpen(true);
      setActiveIdx(-1);
      setFetching(false);
    } else if (value.trim().length >= 3) {
      // No local match — try remote after 400ms debounce
      setSuggestions([]);
      apiTimer.current = setTimeout(() => fetchRemote(value), 400);
    } else {
      setSuggestions([]);
      setOpen(false);
    }
    return () => clearTimeout(apiTimer.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // ── Close on outside click ───────────────────────────────────────────────────
  useEffect(() => {
    function onClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // ── Pick a suggestion ────────────────────────────────────────────────────────
  function pick(label) {
    onChange({ target: { name, value: label } });
    setOpen(false);
    setSuggestions([]);
    setActiveIdx(-1);
  }

  // ── Keyboard navigation ──────────────────────────────────────────────────────
  function handleKeyDown(e) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      pick(suggestions[activeIdx]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
      <div style={{ position: "relative" }}>
        <input
          id={id}
          name={name}
          type="text"
          value={value}
          placeholder={placeholder}
          className={className}
          required={required}
          autoComplete="off"
          onChange={onChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
        />
        {fetching && (
          <span style={{
            position: "absolute", right: 10, top: "50%",
            transform: "translateY(-50%)",
            width: 13, height: 13,
            border: "2px solid #e2e8f0", borderTopColor: "#2563eb",
            borderRadius: "50%", animation: "lac-spin .7s linear infinite",
            pointerEvents: "none",
          }} />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul style={{
          position: "absolute", top: "calc(100% + 3px)", left: 0, right: 0,
          background: "#fff", border: "1.5px solid #e2e8f0",
          borderRadius: 8, boxShadow: "0 8px 24px rgba(0,0,0,.12)",
          zIndex: 9999, margin: 0, padding: "4px 0", listStyle: "none",
          maxHeight: 240, overflowY: "auto",
        }}>
          {suggestions.map((label, i) => {
            const [city, state] = label.split(",").map(s => s.trim());
            const isActive = i === activeIdx;
            return (
              <li
                key={label}
                onMouseDown={() => pick(label)}
                onMouseEnter={() => setActiveIdx(i)}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  background: isActive ? "#2563eb" : "transparent",
                  display: "flex", alignItems: "center", gap: 8,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                  stroke={isActive ? "#fff" : "#94a3b8"}
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  style={{ flexShrink: 0 }}>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <span style={{
                    fontSize: 13, fontWeight: 600,
                    color: isActive ? "#fff" : "#0f172a",
                  }}>{city}</span>
                  {state && (
                    <span style={{
                      fontSize: 11,
                      color: isActive ? "rgba(255,255,255,.75)" : "#94a3b8",
                    }}>{state}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <style>{`@keyframes lac-spin { to { transform: translateY(-50%) rotate(360deg); } }`}</style>
    </div>
  );
}
