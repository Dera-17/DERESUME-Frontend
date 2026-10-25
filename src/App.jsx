import { Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, AdminRoute, GuestRoute } from "./components/RouteGuards";

import DeresumeMarketing from "./home";
import UserDashboard from "./dashboard";
import AdminDashboard from "./admin/admin";
import ResumeBuilder from "./pages/dashboard/ResumeBuilder";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import InfoPage from "./pages/InfoPage";

function NotFound() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", background: "#FAFAF8", color: "#1A1D23", fontFamily: "'Inter', sans-serif",
      gap: "12px",
    }}>
      <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: "48px", fontWeight: 700 }}>404</div>
      <div style={{ color: "#6B7280" }}>This page doesn't exist.</div>
      <Link to="/" style={{ color: "#2B3A67", fontWeight: 600, textDecoration: "none" }}>Back to home</Link>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<DeresumeMarketing />} />

        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />

        <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/:section" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/builder/:id" element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>} />

        <Route path="/:slug" element={<InfoPage />} />

        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/:section" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
