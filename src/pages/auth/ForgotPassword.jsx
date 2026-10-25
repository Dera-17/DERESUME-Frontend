import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { authService } from "../../services/auth";
import { ApiError } from "../../services/api";

const styles = {
  page: { minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#FAFAF8", fontFamily: "'Inter', sans-serif", color: "#1A1D23", padding: "24px" },
  card: { width: "100%", maxWidth: "380px" },
  logo: { fontFamily: "'Source Serif 4', serif", fontWeight: 700, fontSize: "22px", marginBottom: "36px", textAlign: "center" },
  h1: { fontFamily: "'Source Serif 4', serif", fontSize: "24px", fontWeight: 600, marginBottom: "6px" },
  sub: { fontSize: "13.5px", color: "#9C9890", marginBottom: "28px" },
  label: { display: "block", fontSize: "12px", fontWeight: 600, color: "#6B7280", marginBottom: "6px" },
  input: { width: "100%", fontSize: "13.5px", padding: "11px 13px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", marginBottom: "16px", fontFamily: "inherit" },
  button: { width: "100%", background: "#2B3A67", color: "#fff", border: "none", borderRadius: "6px", padding: "12px 18px", fontSize: "14px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" },
  error: { background: "#FBEEEC", color: "#B54A3F", fontSize: "13px", padding: "10px 12px", borderRadius: "6px", marginBottom: "16px" },
  success: { background: "#EAF4EE", color: "#3F7D5C", fontSize: "13px", padding: "12px", borderRadius: "6px", marginBottom: "16px", lineHeight: 1.5 },
  footer: { textAlign: "center", fontSize: "13.5px", color: "#6B7280", marginTop: "22px" },
  link: { color: "#2B3A67", fontWeight: 600, textDecoration: "none" },
};

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [devToken, setDevToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSent(true);
      if (res.dev_reset_token) setDevToken(res.dev_reset_token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        input:focus { border-color: #2B3A67 !important; box-shadow: 0 0 0 3px rgba(43,58,103,0.1); }`}</style>
      <div style={styles.card}>
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <div style={styles.logo}>DERE<span style={{ color: "#C9A15A" }}>SUME</span></div>
        </Link>
        <h1 style={styles.h1}>Reset your password</h1>
        <p style={styles.sub}>We'll help you get back into your account.</p>

        {error && <div style={styles.error}>{error}</div>}
        {sent && (
          <div style={styles.success}>
            If an account exists for that email, a reset link has been generated.
            {devToken && (
              <>
                <br /><br />
                No email provider is configured in this environment, so here's your reset link directly:
                <br />
                <Link to={`/reset-password?token=${devToken}`} style={{ ...styles.link, wordBreak: "break-all" }}>
                  Reset your password →
                </Link>
              </>
            )}
          </div>
        )}

        {!sent && (
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <button type="submit" style={{ ...styles.button, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? "Sending…" : "Send reset link"} {!loading && <ArrowRight size={15} />}
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <Link to="/login" style={styles.link}>Back to login</Link>
        </div>
      </div>
    </div>
  );
}
