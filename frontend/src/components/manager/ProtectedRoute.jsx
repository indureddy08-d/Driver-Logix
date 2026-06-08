// ProtectedRoute.jsx — Route guard for manager pages
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("dlx_manager_token");
  if (!token) {
    return <Navigate to="/manager/login" replace />;
  }
  return children;
}
