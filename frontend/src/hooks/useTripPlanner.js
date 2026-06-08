import { useState, useCallback } from "react";
import { tripApi } from "../api/tripApi";
import { useRecentTrips } from "./useRecentTrips";

const INITIAL_FORM = {
  current_location: "",
  pickup_location: "",
  dropoff_location: "",
  current_cycle_used_hours: "",
  // FMCSA RODS header fields (49 CFR 395.8)
  driver_name: "",
  carrier_name: "",
  main_office_address: "",
  vehicle_numbers: "",
  co_driver_name: "",
  shipper_and_commodity: "",
};

// ── Quick test scenarios ──────────────────────────────────────────────────────
// Realistic inputs that exercise distinct HOS code paths.
// Values chosen so each scenario reliably triggers its named behaviour.

export const PRESETS = [
  {
    id: "short",
    label: "Short Haul",
    description: "~370 km · same-day · no breaks needed",
    form: {
      current_location:         "Mumbai, Maharashtra",
      pickup_location:          "Pune, Maharashtra",
      dropoff_location:         "Nashik, Maharashtra",
      current_cycle_used_hours: "4",
      driver_name:              "Rajesh Kumar",
      carrier_name:             "Shree Ganesh Transport Pvt. Ltd.",
      main_office_address:      "MIDC Industrial Area, Andheri East, Mumbai 400093",
      vehicle_numbers:          "MH-04-AB-1234 / Trailer TN-09",
      co_driver_name:           "",
      shipper_and_commodity:    "Reliance Industries — FMCG Goods, Palletised",
    },
  },
  {
    id: "break",
    label: "Break Required",
    description: "~840 km · triggers mandatory rest stop",
    form: {
      current_location:         "Delhi, NCR",
      pickup_location:          "Jaipur, Rajasthan",
      dropoff_location:         "Ahmedabad, Gujarat",
      current_cycle_used_hours: "20",
      driver_name:              "Suresh Yadav",
      carrier_name:             "Blue Dart Logistics Pvt. Ltd.",
      main_office_address:      "Sector 18, Gurugram, Haryana 122015",
      vehicle_numbers:          "DL-01-CA-5678 / Trailer RJ-14",
      co_driver_name:           "",
      shipper_and_commodity:    "Amul Dairy — Refrigerated Dairy Products",
    },
  },
  {
    id: "fuel",
    label: "Fuel Stop",
    description: "~1,700 km · forces mid-route fuel stop",
    form: {
      current_location:         "Chennai, Tamil Nadu",
      pickup_location:          "Bengaluru, Karnataka",
      dropoff_location:         "Hyderabad, Telangana",
      current_cycle_used_hours: "5",
      driver_name:              "Venkatesh Reddy",
      carrier_name:             "TCI Freight Ltd.",
      main_office_address:      "Anna Salai, Chennai, Tamil Nadu 600002",
      vehicle_numbers:          "TN-09-BZ-9012 / Trailer KA-05",
      co_driver_name:           "",
      shipper_and_commodity:    "Samsung India — Consumer Electronics, Boxed",
    },
  },
  {
    id: "cycle",
    label: "Cycle Exhausted",
    description: "70h used · shows cycle-limit warning",
    form: {
      current_location:         "Kolkata, West Bengal",
      pickup_location:          "Patna, Bihar",
      dropoff_location:         "Varanasi, Uttar Pradesh",
      current_cycle_used_hours: "70",
      driver_name:              "Amit Singh",
      carrier_name:             "Gati-KWE Pvt. Ltd.",
      main_office_address:      "Park Street, Kolkata, West Bengal 700016",
      vehicle_numbers:          "WB-02-CD-3456 / Trailer UP-65",
      co_driver_name:           "",
      shipper_and_commodity:    "Tata Steel — Automotive Components",
    },
  },
];

export function useTripPlanner() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);       // { message, status }
  const [activeTab, setActiveTab] = useState("summary");
  const { trips: recentTrips, saveTrip, clearTrips, removeTrip } = useRecentTrips();

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab("summary");

    try {
      const data = await tripApi.planTrip({
        ...form,
        current_cycle_used_hours: parseFloat(form.current_cycle_used_hours),
      });
      setResult(data);
      saveTrip(form, data);          // persist to recent trips
    } catch (err) {
      setResult(null);
      setError({ message: err.message, status: err.status ?? null });
    } finally {
      setLoading(false);
    }
  }, [form, saveTrip]);

  const reset = useCallback(() => {
    setForm(INITIAL_FORM);
    setResult(null);
    setError(null);
  }, []);

  const loadPreset = useCallback((preset) => {
    setForm(preset.form);
    setResult(null);
    setError(null);
  }, []);

  // Load a recent trip — populates the form and clears the current result
  const loadRecentTrip = useCallback((trip) => {
    setForm(trip.form);
    setResult(null);
    setError(null);
  }, []);

  const planDirect = useCallback(async (formData) => {
    setForm(formData);
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab("summary");
    try {
      const data = await tripApi.planTrip({
        ...formData,
        current_cycle_used_hours: parseFloat(formData.current_cycle_used_hours),
      });
      setResult(data);
      saveTrip(formData, data);
    } catch (err) {
      setResult(null);
      setError({ message: err.message, status: err.status ?? null });
    } finally {
      setLoading(false);
    }
  }, [saveTrip]);

  return {
    form, result, loading, error, activeTab, setActiveTab,
    handleChange, handleSubmit, reset, loadPreset, planDirect,
    recentTrips, loadRecentTrip, clearTrips, removeTrip,
  };
}
