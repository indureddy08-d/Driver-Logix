/**
 * DriverProtectedRoute.jsx — Route protection for driver pages
 * Checks for driver authentication and redirects to login if needed
 */

import { Navigate } from "react-router-dom";

export default function DriverProtectedRoute({ children }) {
  // Check for driver authentication token
  const token = localStorage.getItem("dlx_driver_token");
  
  // Simple mock authentication check
  // In production, this would validate tokens with backend
  if (!token) {
    return <Navigate to="/driver/login" replace />;
  }
  
  return children;
}
