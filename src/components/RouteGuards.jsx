import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PAGE_STYLE = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#0E0E10",
  color: "#EDEBE6",
  fontFamily: "'Inter', sans-serif",
};

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={PAGE_STYLE}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={PAGE_STYLE}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={PAGE_STYLE}>Loading…</div>;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return children;
}
