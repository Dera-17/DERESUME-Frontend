import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

const CONTENT = {
  about: {
    title: "About DERESUME",
    eyebrow: "Our story",
    text: "DERESUME is built to make professional resume creation simpler, clearer, and more effective. We combine thoughtful templates, practical career tools, and AI-assisted writing in one focused workspace.",
  },
  careers: {
    title: "Careers",
    eyebrow: "Work with us",
    text: "We are building the next generation of career tools. This page is ready for open roles and application details as the team grows.",
  },
  blog: {
    title: "DERESUME Blog",
    eyebrow: "Insights",
    text: "Career strategy, resume advice, interview preparation, and practical guidance for getting closer to the opportunities you want.",
  },
  press: {
    title: "Press",
    eyebrow: "DERESUME newsroom",
    text: "Press resources, company announcements, product updates, and media information will live here.",
  },
  "help-center": {
    title: "Help Center",
    eyebrow: "Support",
    text: "Find answers about building resumes, using templates, AI tools, downloads, billing, and account settings.",
  },
  "resume-examples": {
    title: "Resume Examples",
    eyebrow: "Examples",
    text: "Explore practical resume examples for different roles, experience levels, and industries.",
  },
  "career-advice": {
    title: "Career Advice",
    eyebrow: "Career guidance",
    text: "Practical guidance for applications, interviews, positioning your experience, and building a stronger professional profile.",
  },
  guides: {
    title: "Guides",
    eyebrow: "Resources",
    text: "Step-by-step guides for creating resumes, tailoring applications, improving ATS compatibility, and using DERESUME effectively.",
  },
  privacy: {
    title: "Privacy",
    eyebrow: "Your data",
    text: "This page is reserved for DERESUME's privacy policy and data-handling terms.",
  },
  terms: {
    title: "Terms",
    eyebrow: "Legal",
    text: "This page is reserved for DERESUME's terms of service.",
  },
  contact: {
    title: "Contact",
    eyebrow: "Get in touch",
    text: "Have a question or need help? Contact information and support channels will be available here.",
  },
  security: {
    title: "Security",
    eyebrow: "Trust",
    text: "Learn how DERESUME protects accounts, application data, and the services connected to your workspace.",
  },
};

export default function InfoPage() {
  const { slug = "about" } = useParams();
  const page = CONTENT[slug] || {
    title: "DERESUME",
    eyebrow: "Resources",
    text: "This DERESUME resource is being prepared.",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAFAF8",
      color: "#1A1D23",
      fontFamily: "'Inter', sans-serif",
    }}>
      <header style={{
        height: 64, borderBottom: "1px solid #E4E2DC", background: "#fff",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 28px",
      }}>
        <Link to="/" style={{
          fontFamily: "'Source Serif 4', serif", fontSize: 19, fontWeight: 700,
          color: "#1A1D23", textDecoration: "none",
        }}>
          DERE<span style={{ color: "#C9A15A" }}>SUME</span>
        </Link>
        <Link to="/register" style={{
          display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 15px",
          borderRadius: 6, background: "#2B3A67", color: "#fff",
          textDecoration: "none", fontSize: 13, fontWeight: 600,
        }}>
          Get started <ArrowRight size={14} />
        </Link>
      </header>

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "90px 24px 120px" }}>
        <Link to="/" style={{
          display: "inline-flex", alignItems: "center", gap: 7, color: "#6B7280",
          textDecoration: "none", fontSize: 13, marginBottom: 38,
        }}>
          <ArrowLeft size={15} /> Back home
        </Link>
        <div style={{
          color: "#C9A15A", fontSize: 12, fontWeight: 700,
          letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 14,
        }}>
          {page.eyebrow}
        </div>
        <h1 style={{
          fontFamily: "'Source Serif 4', Georgia, serif", fontSize: "clamp(38px, 6vw, 62px)",
          lineHeight: 1.05, fontWeight: 600, margin: "0 0 22px",
        }}>
          {page.title}
        </h1>
        <p style={{
          maxWidth: 680, fontSize: 17, lineHeight: 1.8, color: "#6B7280", margin: 0,
        }}>
          {page.text}
        </p>

        <div style={{
          marginTop: 48, padding: 24, background: "#fff",
          border: "1px solid #E4E2DC", borderRadius: 8,
        }}>
          <strong style={{ fontSize: 14 }}>DERESUME workspace</strong>
          <p style={{ color: "#6B7280", fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 18px" }}>
            Ready to build something useful? Open your dashboard to continue working on your resumes and career tools.
          </p>
          <Link to="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 16px",
            background: "#2B3A67", color: "#fff", borderRadius: 6,
            textDecoration: "none", fontSize: 13, fontWeight: 600,
          }}>
            Open dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    </div>
  );
}
