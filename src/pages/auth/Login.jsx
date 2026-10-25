import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../services/api";

const styles = {
  page: {
    minHeight: "100vh", display: "flex", background: "#FAFAF8",
    fontFamily: "'Inter', sans-serif", color: "#1A1D23",
  },
  panel: {
    flex: 1, display: "flex", flexDirection: "column", justifyContent: "center",
    alignItems: "center", padding: "40px 24px",
  },
  card: { width: "100%", maxWidth: "380px" },
  logo: { fontFamily: "'Source Serif 4', serif", fontWeight: 700, fontSize: "22px", marginBottom: "36px", textAlign: "center" },
  h1: { fontFamily: "'Source Serif 4', serif", fontSize: "24px", fontWeight: 600, marginBottom: "6px" },
  sub: { fontSize: "13.5px", color: "#9C9890", marginBottom: "28px" },
  label: { display: "block", fontSize: "12px", fontWeight: 600, color: "#6B7280", marginBottom: "6px" },
  input: {
    width: "100%", fontSize: "13.5px", padding: "11px 13px", border: "1px solid #E4E2DC",
    borderRadius: "6px", outline: "none", marginBottom: "16px", fontFamily: "inherit",
  },
  button: {
    width: "100%", background: "#2B3A67", color: "#fff", border: "none", borderRadius: "6px",
    padding: "12px 18px", fontSize: "14px", fontWeight: 600, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
  },
  error: {
    background: "#FBEEEC", color: "#B54A3F", fontSize: "13px", padding: "10px 12px",
    borderRadius: "6px", marginBottom: "16px",
  },
  footer: { textAlign: "center", fontSize: "13.5px", color: "#6B7280", marginTop: "22px" },
  link: { color: "#2B3A67", fontWeight: 600, textDecoration: "none" },
  side: {
    display: "none", flex: 1, background: "#1A1D23", color: "#FAFAF8",
    flexDirection: "column", justifyContent: "center", padding: "60px",
  },
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      const dest = location.state?.from || "/dashboard";
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        input:focus { border-color: #2B3A67 !important; box-shadow: 0 0 0 3px rgba(43,58,103,0.1); }
        @media (min-width: 900px) { .auth-side { display: flex !important; } }`}</style>
      <div style={styles.panel}>
        <div style={styles.card}>
          <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
            <div style={styles.logo}>DERE<span style={{ color: "#C9A15A" }}>SUME</span></div>
          </Link>
          <h1 style={styles.h1}>Welcome back</h1>
          <p style={styles.sub}>Log in to keep working on your resume.</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />

            <label style={styles.label}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...styles.input, paddingRight: "40px" }}
                type={showPw ? "text" : "password"} required value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: "10px", top: "10px", background: "none", border: "none", cursor: "pointer", color: "#9C9890" }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div style={{ textAlign: "right", marginBottom: "18px", marginTop: "-8px" }}>
              <Link to="/forgot-password" style={{ ...styles.link, fontSize: "12.5px" }}>Forgot password?</Link>
            </div>

            <button type="submit" style={{ ...styles.button, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? "Logging in…" : "Log in"} {!loading && <ArrowRight size={15} />}
            </button>
          </form>

          <div style={styles.footer}>
            Don't have an account? <Link to="/register" style={styles.link}>Sign up</Link>
          </div>
        </div>
      </div>
      <div className="auth-side" style={styles.side}>
        <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: "28px", lineHeight: 1.4, maxWidth: "420px" }}>
          "A resume that reads well and parses cleanly through an ATS."
        </div>
        <div style={{ color: "#9C9890", fontSize: "13.5px", marginTop: "18px" }}>Build it section by section, improved line by line.</div>
      </div>
    </div>
  );
}
