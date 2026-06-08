/**
 * authApi.js — Mock authentication API
 *
 * All accounts are stored in localStorage so they persist across
 * browser restarts, refreshes, and tab closes.
 *
 * Replace function bodies with real fetch() calls when Django backend is ready.
 */

const MOCK_DELAY = 1200;

const MANAGERS_KEY = "dlx_mock_managers";
const DRIVERS_KEY  = "dlx_mock_drivers";

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function readList(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
function writeList(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ── One-time migration: move any accounts saved in sessionStorage to localStorage
// This fixes accounts created before the localStorage fix was applied.
function migrateFromSession(key) {
  try {
    const old = sessionStorage.getItem(key);
    if (!old) return;
    const oldAccounts = JSON.parse(old);
    if (!oldAccounts?.length) return;
    const existing = readList(key);
    const existingEmails = new Set(existing.map(a => a.email));
    const toMigrate = oldAccounts.filter(a => !existingEmails.has(a.email));
    if (toMigrate.length) {
      writeList(key, [...existing, ...toMigrate]);
    }
    sessionStorage.removeItem(key);
  } catch { /* ignore */ }
}

// ── Seed demo accounts — written to localStorage once so they always exist
const SEED_MANAGER = {
  email: "manager@demo.com", password: "password123",
  token: "mock-jwt-manager-abc123",
  manager_name: "Demo Manager", mobile: "9876543210",
  company_name: "Demo Logistics Pvt. Ltd.",
  company_location: "Andheri East, Mumbai, Maharashtra",
};
const SEED_DRIVER = {
  email: "driver@demo.com", password: "password123",
  token: "mock-jwt-driver-xyz789",
  full_name: "Demo Driver", mobile: "9876543211",
  current_location: "Pune, Maharashtra",
  license_number: "MH12-20200012345",
  experience_years: "3", vehicle_type: "heavy_truck",
};

function ensureSeeds() {
  // Migrate old sessionStorage accounts first
  migrateFromSession(MANAGERS_KEY);
  migrateFromSession(DRIVERS_KEY);

  // Write seed manager if not present
  const managers = readList(MANAGERS_KEY);
  if (!managers.find(a => a.email === SEED_MANAGER.email)) {
    writeList(MANAGERS_KEY, [SEED_MANAGER, ...managers]);
  }

  // Write seed driver if not present
  const drivers = readList(DRIVERS_KEY);
  if (!drivers.find(a => a.email === SEED_DRIVER.email)) {
    writeList(DRIVERS_KEY, [SEED_DRIVER, ...drivers]);
  }
}

// Run once when the module loads
ensureSeeds();

function getManagers() { return readList(MANAGERS_KEY); }
function getDrivers()  { return readList(DRIVERS_KEY); }

// ── Manager signup ────────────────────────────────────────────────────────────
export async function managerSignup(formData) {
  await delay(MOCK_DELAY);
  const email = formData.get("email");
  if (getManagers().some(a => a.email === email)) {
    throw new Error("An account with this email already exists.");
  }
  const account = {
    email,
    password:         formData.get("password"),
    token:            `mock-jwt-manager-${Date.now()}`,
    manager_name:     formData.get("manager_name")     || "",
    mobile:           formData.get("mobile")           || "",
    company_name:     formData.get("company_name")     || "",
    company_location: formData.get("company_location") || "",
  };
  writeList(MANAGERS_KEY, [...getManagers(), account]);
  return { success: true, message: "Manager account request submitted. Company verification is pending." };
}

// ── Manager login ─────────────────────────────────────────────────────────────
export async function managerLogin({ email, password }) {
  await delay(MOCK_DELAY);
  const account = getManagers().find(a => a.email === email);
  if (!account) throw new Error("No manager account found with this email.");
  if (account.password !== password) throw new Error("Incorrect password. Please try again.");
  localStorage.setItem("dlx_manager_profile", JSON.stringify(account));
  return { success: true, token: account.token, manager: { email: account.email, name: account.manager_name } };
}

// ── Driver signup ─────────────────────────────────────────────────────────────
export async function driverSignup(formData) {
  await delay(MOCK_DELAY);
  const email = formData.get("email");
  if (getDrivers().some(a => a.email === email)) {
    throw new Error("An account with this email already exists.");
  }
  const account = {
    email,
    password:         formData.get("password"),
    token:            `mock-jwt-driver-${Date.now()}`,
    full_name:        formData.get("full_name")        || "",
    mobile:           formData.get("mobile")           || "",
    current_location: formData.get("current_location") || "",
    license_number:   formData.get("license_number")   || "",
    experience_years: formData.get("experience_years") || "",
    vehicle_type:     formData.get("vehicle_type")     || "",
  };
  writeList(DRIVERS_KEY, [...getDrivers(), account]);
  return { success: true, message: "Driver account request submitted. License verification is pending." };
}

// ── Driver login ──────────────────────────────────────────────────────────────
export async function driverLogin({ email, password }) {
  await delay(MOCK_DELAY);
  const account = getDrivers().find(a => a.email === email);
  if (!account) throw new Error("No driver account found with this email.");
  if (account.password !== password) throw new Error("Incorrect password. Please try again.");
  localStorage.setItem("dlx_driver_profile", JSON.stringify(account));
  return { success: true, token: account.token, driver: { email: account.email, name: account.full_name } };
}
