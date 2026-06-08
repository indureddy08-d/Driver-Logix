/**
 * dispatchStore.js — Shared in-browser store for dispatches and accepted trips.
 *
 * Manager posts a dispatch → saved to localStorage under "dlx_dispatches".
 * Driver accepts a dispatch → moved to "dlx_accepted_trips".
 * Both sides read from the same keys so data is always in sync.
 *
 * Replace localStorage calls with real API fetch() when backend is ready.
 */

const DISPATCHES_KEY  = "dlx_dispatches";
const ACCEPTED_KEY    = "dlx_accepted_trips";

// ── Helpers ──────────────────────────────────────────────────────────────────

function read(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { return []; }
}

function write(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId() {
  return "DISP-" + Date.now().toString(36).toUpperCase();
}

// ── Dispatches (posted by manager) ───────────────────────────────────────────

export function getDispatches() {
  return read(DISPATCHES_KEY);
}

export function postDispatch(formData) {
  const dispatches = read(DISPATCHES_KEY);
  const newDispatch = {
    id:                  generateId(),
    companyName:         formData.companyName,
    companyLocation:     formData.companyLocation,
    pickupLocation:      formData.pickupLocation,
    dropoffLocation:     formData.dropoffLocation,
    pickupDate:          formData.pickupDate,
    pickupTime:          formData.pickupTime,
    expectedDeliveryDate: formData.expectedDeliveryDate,
    cargoType:           formData.cargoType,
    cargoWeight:         formData.cargoWeight,
    vehicleTypeRequired: formData.vehicleTypeRequired,
    specialInstructions: formData.specialInstructions,
    minimumExperience:   formData.minimumExperience,
    licenseTypeRequired: formData.licenseTypeRequired,
    eldRequired:         formData.eldRequired,
    postedAt:            new Date().toISOString(),
    status:              "open",   // open | accepted | completed
  };
  dispatches.unshift(newDispatch);
  write(DISPATCHES_KEY, dispatches);
  return newDispatch;
}

export function deleteDispatch(id) {
  const dispatches = read(DISPATCHES_KEY).filter(d => d.id !== id);
  write(DISPATCHES_KEY, dispatches);
}

export function updateDispatch(id, fields) {
  const dispatches = read(DISPATCHES_KEY).map(d =>
    d.id === id ? { ...d, ...fields } : d
  );
  write(DISPATCHES_KEY, dispatches);
  // Also update the accepted trip record if it exists
  const accepted = read(ACCEPTED_KEY).map(t =>
    t.id === id ? { ...t, ...fields } : t
  );
  write(ACCEPTED_KEY, accepted);
}

// ── Accepted trips (driver accepted a dispatch) ───────────────────────────────

export function getAcceptedTrips() {
  return read(ACCEPTED_KEY);
}

export function acceptDispatch(dispatchId, driverInfo = {}) {
  const dispatches = read(DISPATCHES_KEY);
  const dispatch   = dispatches.find(d => d.id === dispatchId);
  if (!dispatch) return;

  dispatch.status = "accepted";
  write(DISPATCHES_KEY, dispatches);

  const accepted = read(ACCEPTED_KEY);
  if (!accepted.find(t => t.id === dispatchId)) {
    accepted.unshift({
      ...dispatch,
      acceptedAt: new Date().toISOString(),
      tripStatus: "in_progress",
      driverName:    driverInfo.full_name    || "",
      driverMobile:  driverInfo.mobile       || "",
      driverEmail:   driverInfo.email        || "",
      driverLicense: driverInfo.license_number || "",
      driverVehicle: driverInfo.vehicle_type || "",
      driverExp:     driverInfo.experience_years || "",
    });
    write(ACCEPTED_KEY, accepted);
  }
}

export function completeTrip(dispatchId) {
  const accepted = read(ACCEPTED_KEY).map(t =>
    t.id === dispatchId ? { ...t, tripStatus: "completed" } : t
  );
  write(ACCEPTED_KEY, accepted);

  const dispatches = read(DISPATCHES_KEY).map(d =>
    d.id === dispatchId ? { ...d, status: "completed" } : d
  );
  write(DISPATCHES_KEY, dispatches);
}

// ── Trip plan inputs (persisted per trip until trip completes) ───────────────

const PLAN_INPUTS_KEY = "dlx_trip_plan_inputs";

export function saveTripPlanInputs(dispatchId, inputs) {
  // inputs: { currentLocation, cycleHours, coDriver }
  const all = JSON.parse(localStorage.getItem(PLAN_INPUTS_KEY) || "{}");
  all[dispatchId] = inputs;
  localStorage.setItem(PLAN_INPUTS_KEY, JSON.stringify(all));
}

export function getTripPlanInputs(dispatchId) {
  try {
    const all = JSON.parse(localStorage.getItem(PLAN_INPUTS_KEY) || "{}");
    return all[dispatchId] || null;
  } catch { return null; }
}

export function clearTripPlanInputs(dispatchId) {
  const all = JSON.parse(localStorage.getItem(PLAN_INPUTS_KEY) || "{}");
  delete all[dispatchId];
  localStorage.setItem(PLAN_INPUTS_KEY, JSON.stringify(all));
}
