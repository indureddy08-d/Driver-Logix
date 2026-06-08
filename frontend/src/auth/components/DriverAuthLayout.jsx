// DriverAuthLayout.jsx — thin wrapper so existing driver imports keep working
import AuthLayout from "./AuthLayout";

export default function DriverAuthLayout({ children }) {
  return <AuthLayout variant="driver">{children}</AuthLayout>;
}
