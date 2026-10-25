import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Menu,
  X,
  Sparkles,
  Target,
  LayoutTemplate,
  Eye,
  FileSearch,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Quote,
  Download,
  Wand2,
  ListChecks,
} from "lucide-react";

/* ---------------------------------------------------------
   DERESUME — Marketing site
   Design system:
   ink   #2B3A67  (primary / headlines / nav)
   paper #FAFAF8  (background)
   text  #1A1D23  (near-black)
   muted #6B7280  (secondary text)
   line  #E4E2DC  (borders / rules)
   brass #C9A15A  (accent — used sparingly, like foil/wax-seal)
   good  #3F7D5C
   warn  #B5822A
   bad   #B54A3F
   Display face: serif (editorial / letterhead). Body: grotesk.
--------------------------------------------------------- */

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, visible] = useReveal();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(14px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: "12px",
        fontWeight: 600,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: "#C9A15A",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "14px",
      }}
    >
      <span
        style={{
          width: "22px",
          height: "1px",
          background: "#C9A15A",
          display: "inline-block",
        }}
      />
      {children}
    </div>
  );
}
function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
  titleColor = "#1A1D23",
  subColor = "#6B7280",
}) {
  return (
    <div
      style={{
        textAlign: align,
        maxWidth: align === "center" ? "640px" : "560px",
        margin: align === "center" ? "0 auto 56px" : "0 0 56px",
      }}
    >
      <SectionLabel>{eyebrow}</SectionLabel>

      <h2
        style={{
          fontFamily: "'Source Serif 4', Georgia, serif",
          fontSize: "clamp(28px, 3.4vw, 40px)",
          fontWeight: 600,
          color: titleColor,
          color: subColor,
          lineHeight: 1.2,
          marginBottom: sub ? "14px" : 0,
        }}
      >
        {title}
      </h2>

      {sub && (
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "16px",
            color: "#6B7280",
            lineHeight: 1.6,
          }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  onClick,
  style = {},
}) {
  const base = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: size === "lg" ? "15.5px" : "14px",
    padding: size === "lg" ? "13px 26px" : "10px 20px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "all 0.18s ease",
    border: "1px solid transparent",
    whiteSpace: "nowrap",
  };
  const variants = {
    primary: { background: "#2B3A67", color: "#FAFAF8" },
    outline: {
      background: "transparent",
      color: "#1A1D23",
      borderColor: "#D8D5CD",
    },
    ghost: { background: "transparent", color: "#1A1D23" },
    brass: { background: "#C9A15A", color: "#1A1D23" },
  };
  const [hover, setHover] = useState(false);
  const hoverStyle = {
    primary: { background: "#233056" },
    outline: {
      background: "#F2F0EA",
      color: "#1A1D23",
      borderColor: "#C7C3B8",
    },
    ghost: { background: "#F2F0EA" },
    brass: { background: "#BE9450" },
  };
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...base,
        ...variants[variant],
        ...style,
        ...(hover ? hoverStyle[variant] : {}),
      }}
    >
      {children}
      {Icon && <Icon size={16} strokeWidth={2.25} />}
    </button>
  );
}

/* ---------- Mini resume document (hero + templates) ---------- */
function ResumeDoc({ scale = 1, rotate = -2, style = {} }) {
  return (
    <div
      style={{
        width: "380px",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        background: "#FFFFFF",
        border: "1px solid #E4E2DC",
        borderRadius: "3px",
        boxShadow:
          "0 30px 60px -20px rgba(26,29,35,0.28), 0 8px 20px -8px rgba(26,29,35,0.12)",
        padding: "30px 28px",
        fontFamily: "'Inter', sans-serif",
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "19px",
          fontWeight: 600,
          color: "#1A1D23",
        }}
      >
        Adaeze Nwosu
      </div>
      <div
        style={{
          fontSize: "11px",
          color: "#C9A15A",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginTop: "3px",
        }}
      >
        Senior Product Designer
      </div>
      <div style={{ fontSize: "10.5px", color: "#9C9890", marginTop: "6px" }}>
        adaeze.n@mail.com · Lagos, NG · linkedin.com/in/adaezen
      </div>
      <div
        style={{ height: "1px", background: "#EDEBE4", margin: "16px 0 14px" }}
      />
      <div
        style={{
          fontSize: "10px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#2B3A67",
          textTransform: "uppercase",
          marginBottom: "8px",
        }}
      >
        Experience
      </div>
      <div style={{ fontSize: "11.5px", fontWeight: 600, color: "#1A1D23" }}>
        Lead Product Designer — Fenwick & Co.
      </div>
      <div style={{ fontSize: "10px", color: "#9C9890", marginBottom: "6px" }}>
        2022 — Present
      </div>
      <div style={{ fontSize: "10.5px", color: "#5B5850", lineHeight: 1.65 }}>
        Led redesign that lifted activation 34%. Managed team of 4 across three
        product lines.
      </div>
      <div
        style={{ height: "1px", background: "#EDEBE4", margin: "16px 0 14px" }}
      />
      <div
        style={{
          fontSize: "10px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#2B3A67",
          textTransform: "uppercase",
          marginBottom: "8px",
        }}
      >
        Skills
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {["Figma", "Design Systems", "User Research", "Prototyping"].map(
          (s) => (
            <span
              key={s}
              style={{
                fontSize: "9.5px",
                padding: "3px 9px",
                background: "#F2F0EA",
                borderRadius: "3px",
                color: "#4A4740",
              }}
            >
              {s}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export default function DeresumeMarketing() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [billing, setBilling] = useState("monthly");
  const [heroVideoFinished, setHeroVideoFinished] = useState(false);
  const [heroOverlayVisible, setHeroOverlayVisible] = useState(false);
  const [navbarVisible, setNavbarVisible] = useState(false);
  const [heroContentVisible, setHeroContentVisible] = useState(false);
  const nav = [
    { label: "Product", target: "#features-grid" },
    { label: "Resume Builder", target: "/register" },
    { label: "Templates", target: "#templates-grid" },
    { label: "AI Tools", target: "#ai-tools-grid" },
    { label: "Pricing", target: "#pricing" },
    { label: "Resources", target: "#steps-grid" },
  ];

  const goNav = (target) => {
    setMenuOpen(false);
    if (target.startsWith("#")) {
      const el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    navigate(target);
  };

  const features = [
    {
      icon: Wand2,
      title: "AI Resume Writing",
      desc: "Turn a rough job history into achievement-focused bullet points, in your own voice.",
    },
    {
      icon: Target,
      title: "ATS Optimization",
      desc: "Check formatting and keywords against real applicant tracking systems before you apply.",
    },
    {
      icon: LayoutTemplate,
      title: "Professional Templates",
      desc: "Six typeset layouts built for readability — by recruiters and by machines.",
    },
    {
      icon: Eye,
      title: "Real-Time Preview",
      desc: "Every edit renders instantly, exactly as it will print.",
    },
    {
      icon: FileSearch,
      title: "Job Description Matching",
      desc: "Paste a listing and see precisely which of your skills are missing from it.",
    },
    {
      icon: BarChart3,
      title: "Resume Analytics",
      desc: "Know when a shared resume is viewed, and by how many unique visitors.",
    },
  ];

  const steps = [
    {
      n: "01",
      title: "Choose a template",
      desc: "Pick a layout suited to your industry and experience level.",
    },
    {
      n: "02",
      title: "Add your experience",
      desc: "Fill in roles, education and skills — or import an existing resume.",
    },
    {
      n: "03",
      title: "Improve with AI",
      desc: "Get line-by-line suggestions that sharpen impact without losing your voice.",
    },
    {
      n: "04",
      title: "Download and apply",
      desc: "Export a pixel-accurate PDF, ready for any application system.",
    },
  ];

  const templates = [
    { name: "Modern", tone: "#2B3A67" },
    { name: "Executive", tone: "#1A1D23" },
    { name: "Minimal", tone: "#6B7280" },
    { name: "Professional", tone: "#2B3A67" },
    { name: "Creative", tone: "#B5822A" },
    { name: "Compact", tone: "#3F7D5C" },
  ];

  const aiTools = [
    {
      title: "Summary Generator",
      desc: "Drafts a professional summary from your work history.",
    },
    {
      title: "Experience Rewriter",
      desc: "Rewrites bullets to lead with outcomes, not duties.",
    },
    {
      title: "Skills Suggestions",
      desc: "Recommends in-demand skills relevant to your role.",
    },
    {
      title: "Job Description Matcher",
      desc: "Scores your resume against a specific listing.",
    },
    {
      title: "ATS Checker",
      desc: "Flags formatting that tracking systems misread.",
    },
    {
      title: "Cover Letter Generator",
      desc: "Builds a tailored letter from your resume and the job post.",
    },
  ];

  const testimonials = [
    {
      quote:
        "Build from your own experience, improve it with AI, and keep every version in your DERESUME workspace.",
      name: "Your data",
      role: "Stored in your account",
    },
    {
      quote:
        "Your resumes and cover letters are connected to your authenticated account and backend data.",
      name: "Your workspace",
      role: "Connected to your account",
    },
    {
      quote:
        "Create once, tailor for each application, and return later without losing your work.",
      name: "Your applications",
      role: "Built around your real career data",
    },
  ];

  const faqs = [
    {
      q: "Is DERESUME free to use?",
      a: "Yes. The Free plan includes a limited number of resumes, basic templates, limited AI generations, and PDF export — no credit card required.",
    },
    {
      q: "Will my resume pass ATS screening?",
      a: "Every template is built on clean, parseable structure, and the ATS Checker scores your resume against real applicant tracking patterns before you submit it anywhere.",
    },
    {
      q: "Can I import a resume I already have?",
      a: "Yes. Upload a PDF or DOCX during onboarding and DERESUME will extract your existing content into an editable resume.",
    },
    {
      q: "Can I switch templates without losing my data?",
      a: "Your content and template are stored separately, so switching layouts never affects the information you've entered.",
    },
    {
      q: "What happens to my data if I share a resume publicly?",
      a: "Public resume links show only what you choose to include. Account details, contact preferences and analytics stay private to you.",
    },
  ];

  const pricing = {
    monthly: [
      {
        name: "Free",
        price: "$0",
        period: "/month",
        features: [
          "2 resumes",
          "Basic templates",
          "5 AI generations / month",
          "PDF export",
        ],
        cta: "Get Started",
        variant: "outline",
      },
      {
        name: "Pro",
        price: "$1.99",
        period: "/month",
        features: [
          "Unlimited resumes",
          "All premium templates",
          "150 AI generations / month",
          "ATS checker",
          "Cover letter generator",
        ],
        cta: "Start Pro",
        variant: "primary",
        highlight: true,
      },
      {
        name: "Premium",
        price: "$2.99",
        period: "/month",
        features: [
          "Everything in Pro",
          "Advanced analytics",
          "500 AI generations / month",
          "Priority support",
        ],
        cta: "Start Premium",
        variant: "outline",
      },
    ],
    yearly: [
      {
        name: "Free",
        price: "$0",
        period: "/month",
        features: [
          "2 resumes",
          "Basic templates",
          "5 AI generations / month",
          "PDF export",
        ],
        cta: "Get Started",
        variant: "outline",
      },
      {
        name: "Pro",
        price: "$11",
        period: "/month",
        features: [
          "Unlimited resumes",
          "All premium templates",
          "150 AI generations / month",
          "ATS checker",
          "Cover letter generator",
        ],
        cta: "Start Pro",
        variant: "primary",
        highlight: true,
      },
      {
        name: "Premium",
        price: "$23",
        period: "/month",
        features: [
          "Everything in Pro",
          "Advanced analytics",
          "500 AI generations / month",
          "Priority support",
        ],
        cta: "Start Premium",
        variant: "outline",
      },
    ],
  };

  return (
    <div
      style={{ background: "#FAFAF8", minHeight: "100vh", color: "#1A1D23" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { -webkit-font-smoothing: antialiased; }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
        .deresume-container { max-width: 1160px; margin: 0 auto; padding: 0 28px; }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(-1deg); }
        }
      `}</style>

      {/* ---------------- NAV ---------------- */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,

          opacity: navbarVisible ? 1 : 0,

          transform: navbarVisible ? "translateY(0)" : "translateY(-20px)",

          transition:
            "opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)",

          pointerEvents: navbarVisible ? "auto" : "none",

          background: navbarVisible
            ? "rgba(250, 250, 248, 0.65)"
            : "transparent",

          backdropFilter: navbarVisible ? "blur(8px)" : "none",

          borderBottom: navbarVisible
            ? "1px solid #E4E2DC"
            : "1px solid transparent",
        }}
      >
        <div
          className="deresume-container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "68px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "44px" }}>
            <div
              style={{
                fontFamily: "'Source Serif 4', serif",
                fontWeight: 700,
                fontSize: "20px",
                letterSpacing: "0.01em",
              }}
            >
              DERE<span style={{ color: "#C9A15A" }}>SUME</span>
            </div>
            <nav
              style={{ display: "flex", gap: "30px" }}
              className="desktop-nav"
            >
              {nav.map((item) => (
                <a
                  key={item.label}
                  href={item.target}
                  onClick={(e) => {
                    e.preventDefault();
                    goNav(item.target);
                  }}
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "14.5px",
                    color: "#4A4740",
                    textDecoration: "none",
                    fontWeight: 500,
                  }}
                  className="nav-link"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
          <div
            style={{ display: "flex", alignItems: "center", gap: "10px" }}
            className="desktop-nav"
          >
            <Button variant="ghost" onClick={() => navigate("/login")}>
              Log in
            </Button>

            <Button variant="primary" onClick={() => navigate("/register")}>
              Get Started
            </Button>
          </div>
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: "none",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <div
            style={{
              borderTop: "1px solid #E4E2DC",
              padding: "16px 28px 22px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
            className="mobile-panel"
          >
            {nav.map((item) => (
              <a
                key={item.label}
                href={item.target}
                onClick={(e) => {
                  e.preventDefault();
                  goNav(item.target);
                }}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "15px",
                  color: "#1A1D23",
                  textDecoration: "none",
                }}
              >
                {item.label}
              </a>
            ))}
            <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
              <Button
                variant="outline"
                style={{ flex: 1 }}
                onClick={() => navigate("/login")}
              >
                Log in
              </Button>
              <Button
                variant="primary"
                style={{ flex: 1 }}
                onClick={() => navigate("/register")}
              >
                Get Started
              </Button>
            </div>
          </div>
        )}

        <style>{`
          @media (max-width: 860px) {
            .desktop-nav { display: none !important; }
            .mobile-menu-btn { display: block !important; }
          }
          .nav-link:hover { color: #2B3A67 !important; }
        `}</style>
      </header>

      {/* ---------------- HERO ---------------- */}
      {/* ---------------- CINEMATIC HERO ---------------- */}
      <section
        style={{
          position: "relative",
          minHeight: "100svh",
          overflow: "hidden",
          background: "#0B0D12",
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* =========================================
      INTRO VIDEO
      ========================================= */}
        <video
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => {
            // 1. Video has finished.
            // Start showing the dark overlay.
            setHeroOverlayVisible(true);

            // 2. Wait half a second, then show navbar.
            setTimeout(() => {
              setNavbarVisible(true);
            }, 500);

            // 3. Then show the hero content.
            setTimeout(() => {
              setHeroContentVisible(true);
            }, 850);
          }}
          onError={() => {
            // If the video fails, don't leave the page blank.
            setHeroOverlayVisible(true);

            setTimeout(() => {
              setNavbarVisible(true);
            }, 300);

            setTimeout(() => {
              setHeroContentVisible(true);
            }, 600);
          }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 0,
          }}
        >
          <source src="/intro.mp4" type="video/mp4" />
        </video>
        {/* =========================================
      PRIMARY DARK GRADIENT
      Keeps the left side dark enough for text
      while allowing the video to remain visible.
      ========================================= */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,

            background: `
      linear-gradient(
        90deg,
        rgba(8, 10, 16, 0.96) 0%,
        rgba(8, 10, 16, 0.86) 30%,
        rgba(8, 10, 16, 0.62) 55%,
        rgba(8, 10, 16, 0.38) 78%,
        rgba(8, 10, 16, 0.58) 100%
      )
    `,

            opacity: heroOverlayVisible ? 1 : 0,

            transition: "opacity 0.55s ease",

            pointerEvents: "none",
          }}
        />

        {/* =========================================
      BOTTOM GRADIENT
      Gives the hero a cinematic fade at bottom.
      ========================================= */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,

            background:
              "linear-gradient(0deg, rgba(8,10,16,0.72) 0%, rgba(8,10,16,0.08) 48%, rgba(8,10,16,0.18) 100%)",

            opacity: heroOverlayVisible ? 1 : 0,

            transition: "opacity 0.55s ease",

            pointerEvents: "none",
          }}
        />

        {/* =========================================
      SUBTLE VIDEO VIGNETTE
      ========================================= */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,

            background:
              "radial-gradient(circle at center, transparent 25%, rgba(5,7,12,0.32) 100%)",

            opacity: heroOverlayVisible ? 1 : 0,

            transition: "opacity 0.65s ease",

            pointerEvents: "none",
          }}
        />

        {/* =========================================
      HERO CONTENT
      ========================================= */}
        <div
          className="deresume-container cinematic-hero-content"
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            paddingTop: "90px",
            paddingBottom: "90px",

            opacity: heroContentVisible ? 1 : 0,

            transform: heroContentVisible
              ? "translateY(0)"
              : "translateY(30px)",

            transition:
              "opacity 0.9s ease, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)",

            pointerEvents: heroContentVisible ? "auto" : "none",

            // transition:
            //   "opacity 1.1s ease, transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)",

            // pointerEvents: heroVideoFinished ? "auto" : "none",
          }}
        >
          <div
            id="hero-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) 420px",
              gap: "56px",
              alignItems: "center",
            }}
          >
            {/* =========================================
          HERO COPY
          ========================================= */}
            <div>
              <SectionLabel>AI-assisted resume builder</SectionLabel>

              <h1
                style={{
                  fontFamily: "'Source Serif 4', Georgia, serif",
                  fontSize: "clamp(42px, 5.8vw, 72px)",
                  lineHeight: 1.04,
                  fontWeight: 600,
                  color: "#FAFAF8",
                  marginBottom: "24px",
                  maxWidth: "700px",
                  letterSpacing: "-0.025em",
                }}
              >
                Build a resume
                <br />
                that gets noticed.
              </h1>

              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "17px",
                  color: "rgba(250,250,248,0.76)",
                  lineHeight: 1.7,
                  maxWidth: "530px",
                  marginBottom: "34px",
                }}
              >
                DERESUME helps you write, format and optimize a resume that
                reads well to a hiring manager and parses cleanly through an
                applicant tracking system — built section by section, improved
                line by line.
              </p>

              {/* CTA BUTTONS */}
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="brass"
                  size="lg"
                  icon={ArrowRight}
                  onClick={() => navigate("/register")}
                >
                  Create Your Resume
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate("/templates")}
                  style={{
                    color: "#FAFAF8",
                    borderColor: "rgba(250,250,248,0.35)",
                    background: "rgba(250,250,248,0.04)",
                  }}
                >
                  Explore Templates
                </Button>
              </div>

              {/* HERO STATS */}
              <div
                style={{
                  display: "flex",
                  gap: "34px",
                  marginTop: "42px",
                  flexWrap: "wrap",
                }}
              >
                {[
                  ["6", "resume templates"],
                  ["0–100", "ATS score"],
                  ["PDF", "pixel-accurate export"],
                ].map(([big, small]) => (
                  <div key={small}>
                    <div
                      style={{
                        fontFamily: "'Source Serif 4', serif",
                        fontSize: "23px",
                        fontWeight: 600,
                        color: "#C9A15A",
                        marginBottom: "2px",
                      }}
                    >
                      {big}
                    </div>

                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "12.5px",
                        color: "rgba(250,250,248,0.55)",
                      }}
                    >
                      {small}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* =========================================
          RESUME DOCUMENT
          ========================================= */}
            <div
              style={{
                position: "relative",
                height: "500px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  animation: "floatSlow 7s ease-in-out infinite",
                }}
              >
                <ResumeDoc
                  scale={0.98}
                  style={{
                    boxShadow:
                      "0 40px 90px -25px rgba(0,0,0,0.65), 0 12px 30px -12px rgba(0,0,0,0.35)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* =========================================
      VIDEO LOADING INDICATOR
      Only visible before video ends.
      ========================================= */}
        {!heroVideoFinished && (
          <div
            style={{
              position: "absolute",
              zIndex: 3,
              left: "50%",
              bottom: "32px",
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "center",
              gap: "9px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "10px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "rgba(250,250,248,0.55)",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#C9A15A",
                animation: "heroPulse 1.5s ease-in-out infinite",
              }}
            />
            Preparing your resume experience
          </div>
        )}

        {/* =========================================
      RESPONSIVE HERO CSS
      ========================================= */}
        <style>{`
    @keyframes heroPulse {
      0%, 100% {
        opacity: 0.35;
        transform: scale(0.85);
      }

      50% {
        opacity: 1;
        transform: scale(1);
      }
    }

    @media (max-width: 900px) {
      #hero-grid {
        grid-template-columns: 1fr !important;
      }

      .cinematic-hero-content {
        padding-top: 70px !important;
        padding-bottom: 70px !important;
      }

      .cinematic-hero-content > #hero-grid > div:last-child {
        height: 420px !important;
      }
    }

    @media (max-width: 600px) {
      .cinematic-hero-content {
        padding-top: 55px !important;
        padding-bottom: 70px !important;
      }

      .cinematic-hero-content h1 {
        font-size: clamp(38px, 11vw, 54px) !important;
      }

      .cinematic-hero-content > #hero-grid > div:last-child {
        height: 340px !important;
        margin-top: -10px;
      }

      .cinematic-hero-content > #hero-grid > div:last-child > div {
        transform: scale(0.72);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .cinematic-hero-content {
        opacity: 1 !important;
        transform: none !important;
      }
    }
  `}</style>
      </section>

      {/* ---------------- PRODUCT PREVIEW ---------------- */}
      <section style={{ padding: "0 0 100px" }}>
        <div className="deresume-container">
          <Reveal>
            <div
              style={{
                border: "1px solid #E4E2DC",
                borderRadius: "10px",
                background: "#FFFFFF",
                boxShadow: "0 24px 60px -30px rgba(26,29,35,0.25)",
                overflow: "hidden",
              }}
            >
              {/* fake browser chrome */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 16px",
                  borderBottom: "1px solid #E4E2DC",
                  background: "#F7F6F2",
                }}
              >
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: "#E0C2A0",
                  }}
                />
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: "#D8D5CD",
                  }}
                />
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: "#D8D5CD",
                  }}
                />
                <div
                  style={{
                    marginLeft: "12px",
                    fontSize: "11.5px",
                    color: "#9C9890",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  app.deresume.app/builder/senior-pm-resume
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "180px 1fr 260px",
                }}
                id="app-preview-grid"
              >
                {/* sidebar */}
                <div
                  style={{
                    borderRight: "1px solid #E4E2DC",
                    padding: "18px 14px",
                  }}
                  className="hide-sm"
                >
                  {[
                    "Personal Info",
                    "Summary",
                    "Experience",
                    "Education",
                    "Skills",
                    "Projects",
                  ].map((s, i) => (
                    <div
                      key={s}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "12.5px",
                        padding: "9px 10px",
                        borderRadius: "5px",
                        marginBottom: "3px",
                        color: i === 2 ? "#2B3A67" : "#6B7280",
                        background: i === 2 ? "#EEF0F7" : "transparent",
                        fontWeight: i === 2 ? 600 : 500,
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
                {/* editor */}
                <div
                  style={{ padding: "22px", borderRight: "1px solid #E4E2DC" }}
                >
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      fontWeight: 600,
                      marginBottom: "14px",
                      color: "#1A1D23",
                    }}
                  >
                    Work Experience
                  </div>
                  <div
                    style={{
                      border: "1px solid #E4E2DC",
                      borderRadius: "6px",
                      padding: "14px",
                      marginBottom: "12px",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      Senior Product Manager
                    </div>
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "11.5px",
                        color: "#9C9890",
                        marginBottom: "10px",
                      }}
                    >
                      Northline Systems · 2021–Present
                    </div>
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "11.5px",
                        color: "#4A4740",
                        lineHeight: 1.6,
                        padding: "8px 10px",
                        background: "#F7F6F2",
                        borderRadius: "4px",
                      }}
                    >
                      Owned roadmap for core billing product used by 40,000
                      customers.
                    </div>
                    <div
                      style={{ display: "flex", gap: "6px", marginTop: "10px" }}
                    >
                      <span
                        style={{
                          fontSize: "10.5px",
                          padding: "5px 10px",
                          borderRadius: "4px",
                          background: "#FBF3E6",
                          color: "#B5822A",
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 600,
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Sparkles size={11} /> Improve with AI
                      </span>
                    </div>
                  </div>
                </div>
                {/* preview */}
                <div
                  style={{
                    padding: "20px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                  className="hide-sm"
                >
                  <ResumeDoc
                    scale={0.62}
                    rotate={0}
                    style={{
                      boxShadow: "0 10px 24px -12px rgba(26,29,35,0.2)",
                    }}
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
        <style>{`
          @media (max-width: 780px) {
            #app-preview-grid { grid-template-columns: 1fr !important; }
            .hide-sm { display: none !important; }
          }
        `}</style>
      </section>

      {/* ---------------- FEATURES ---------------- */}
      <section style={{ padding: "20px 0 108px", background: "#111820" }}>
        <div className="deresume-container">
          <SectionHeading
            eyebrow="What it does"
            title="Everything a strong resume needs"
            sub="Six tools that cover the whole process — from first draft to final export."
            titleColor="#FAFAF8"
            subColor="rgba(250,250,248,0.65)"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1px",
              background: "#E4E2DC",
              border: "1px solid #E4E2DC",
            }}
            id="features-grid"
          >
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 60}>
                <div
                  style={{
                    background: "#FAFAF8",
                    padding: "30px 26px",
                    height: "100%",
                  }}
                >
                  <f.icon
                    size={20}
                    color="#2B3A67"
                    strokeWidth={1.75}
                    style={{ marginBottom: "16px" }}
                  />
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 600,
                      fontSize: "15px",
                      marginBottom: "8px",
                    }}
                  >
                    {f.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13.5px",
                      color: "#6B7280",
                      lineHeight: 1.6,
                    }}
                  >
                    {f.desc}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 780px) { #features-grid { grid-template-columns: 1fr !important; } }`}</style>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section style={{ padding: "0 0 108px", background: "#F4F2EC" }}>
        <div className="deresume-container" style={{ padding: "88px 28px" }}>
          <SectionHeading
            eyebrow="Process"
            title="From blank page to finished resume"
            align="center"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "36px",
            }}
            id="steps-grid"
          >
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 90}>
                <div>
                  <div
                    style={{
                      fontFamily: "'Source Serif 4', serif",
                      fontSize: "34px",
                      color: "#D9CBA8",
                      fontWeight: 600,
                      marginBottom: "12px",
                    }}
                  >
                    {s.n}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 600,
                      fontSize: "15px",
                      marginBottom: "8px",
                    }}
                  >
                    {s.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13.5px",
                      color: "#6B7280",
                      lineHeight: 1.6,
                    }}
                  >
                    {s.desc}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 780px) { #steps-grid { grid-template-columns: 1fr 1fr !important; row-gap: 32px; } }`}</style>
      </section>

      {/* ---------------- TEMPLATES ---------------- */}
      <section style={{ padding: "108px 0", background: "#111820" }}>
        <div className="deresume-container">
          <SectionHeading
            eyebrow="Templates"
            title="Six layouts, all typeset to print cleanly"
            sub="Switch anytime — your content stays intact."
            titleColor="#fafaf8"
            subColor="rgba(250,250,248,0.65)"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "22px",
            }}
            id="templates-grid"
          >
            {templates.map((t, i) => (
              <Reveal key={t.name} delay={i * 60}>
                <div
                  className="template-card"
                  style={{
                    border: "1px solid #E4E2DC",
                    borderRadius: "8px",
                    overflow: "hidden",
                    background: "#fff",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      height: "180px",
                      background: "#F7F6F2",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderBottom: "1px solid #E4E2DC",
                    }}
                  >
                    <div
                      style={{
                        width: "108px",
                        height: "144px",
                        background: "#fff",
                        border: "1px solid #E4E2DC",
                        boxShadow: "0 8px 18px -10px rgba(26,29,35,0.25)",
                        padding: "12px 10px",
                      }}
                    >
                      <div
                        style={{
                          height: "8px",
                          width: "60%",
                          background: t.tone,
                          marginBottom: "6px",
                          borderRadius: "1px",
                        }}
                      />
                      <div
                        style={{
                          height: "3px",
                          width: "40%",
                          background: "#D8D5CD",
                          marginBottom: "10px",
                          borderRadius: "1px",
                        }}
                      />
                      {[1, 2, 3].map((n) => (
                        <div
                          key={n}
                          style={{
                            height: "3px",
                            width: n === 3 ? "70%" : "100%",
                            background: "#EDEBE4",
                            marginBottom: "4px",
                            borderRadius: "1px",
                          }}
                        />
                      ))}
                      <div
                        style={{
                          height: "5px",
                          width: "35%",
                          background: t.tone,
                          opacity: 0.5,
                          margin: "10px 0 6px",
                          borderRadius: "1px",
                        }}
                      />
                      {[1, 2].map((n) => (
                        <div
                          key={n}
                          style={{
                            height: "3px",
                            width: "90%",
                            background: "#EDEBE4",
                            marginBottom: "4px",
                            borderRadius: "1px",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "14px 16px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 600,
                        fontSize: "14px",
                      }}
                    >
                      {t.name}
                    </span>
                    <ChevronRight size={16} color="#9C9890" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <style>{`
          .template-card:hover { transform: translateY(-4px); box-shadow: 0 16px 32px -18px rgba(26,29,35,0.3); }
          @media (max-width: 780px) { #templates-grid { grid-template-columns: 1fr 1fr !important; } }
          @media (max-width: 480px) { #templates-grid { grid-template-columns: 1fr !important; } }
        `}</style>
      </section>

      {/* ---------------- AI TOOLS ---------------- */}
      <section style={{ padding: "20px 0 108px" }}>
        <div className="deresume-container">
          <SectionHeading
            eyebrow="AI tools"
            title="Assistance where writing gets hard"
            sub="Suggestions you approve before anything changes — never an automatic overwrite."
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0",
            }}
            id="ai-tools-grid"
          >
            {aiTools.map((t, i) => (
              <Reveal key={t.title} delay={i * 50}>
                <div
                  style={{
                    display: "flex",
                    gap: "16px",
                    padding: "20px 4px",
                    borderBottom: "1px solid #E4E2DC",
                  }}
                >
                  <ListChecks
                    size={18}
                    color="#C9A15A"
                    style={{ flexShrink: 0, marginTop: "2px" }}
                    strokeWidth={2}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 600,
                        fontSize: "14.5px",
                        marginBottom: "4px",
                      }}
                    >
                      {t.title}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "13.5px",
                        color: "#6B7280",
                        lineHeight: 1.55,
                      }}
                    >
                      {t.desc}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 700px) { #ai-tools-grid { grid-template-columns: 1fr !important; } }`}</style>
      </section>

      {/* ---------------- TESTIMONIALS ---------------- */}
      <section style={{ padding: "0 0 108px", background: "#2B3A67" }}>
        <div className="deresume-container" style={{ padding: "88px 28px" }}>
          <SectionLabel>
            <span style={{ color: "#C9A15A" }}>Trusted by job seekers</span>
          </SectionLabel>
          <h2
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "clamp(26px, 3vw, 34px)",
              color: "#FAFAF8",
              fontWeight: 600,
              marginBottom: "48px",
              maxWidth: "520px",
            }}
          >
            Reads like something a person wrote.
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "28px",
            }}
            id="testimonial-grid"
          >
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}>
                <div
                  style={{
                    background: "rgba(250,250,248,0.06)",
                    border: "1px solid rgba(250,250,248,0.14)",
                    borderRadius: "8px",
                    padding: "26px",
                  }}
                >
                  <Quote
                    size={18}
                    color="#C9A15A"
                    style={{ marginBottom: "14px" }}
                  />
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "14px",
                      color: "#E8E7E2",
                      lineHeight: 1.65,
                      marginBottom: "20px",
                    }}
                  >
                    {t.quote}
                  </p>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#FAFAF8",
                    }}
                  >
                    {t.name}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "12px",
                      color: "#9BA3C4",
                    }}
                  >
                    {t.role}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 780px) { #testimonial-grid { grid-template-columns: 1fr !important; } }`}</style>
      </section>

      {/* ---------------- PRICING ---------------- */}
      <section style={{ padding: "108px 0" }} id="pricing">
        <div className="deresume-container">
          <SectionHeading
            eyebrow="Pricing"
            title="Plans that scale with your search"
            align="center"
          />
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "48px",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                border: "1px solid #E4E2DC",
                borderRadius: "7px",
                padding: "3px",
                background: "#fff",
              }}
            >
              {["monthly", "yearly"].map((b) => (
                <button
                  key={b}
                  onClick={() => setBilling(b)}
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    padding: "8px 18px",
                    borderRadius: "5px",
                    border: "none",
                    cursor: "pointer",
                    background: billing === b ? "#2B3A67" : "transparent",
                    color: billing === b ? "#FAFAF8" : "#6B7280",
                    textTransform: "capitalize",
                  }}
                >
                  {b}{" "}
                  {b === "yearly" && (
                    <span
                      style={{ color: billing === b ? "#C9A15A" : "#B5822A" }}
                    >
                      · save 20%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "22px",
              alignItems: "start",
            }}
            id="pricing-grid"
          >
            {pricing[billing].map((p) => (
              <div
                key={p.name}
                style={{
                  border: p.highlight
                    ? "1.5px solid #2B3A67"
                    : "1px solid #E4E2DC",
                  borderRadius: "10px",
                  padding: "30px 26px",
                  background: "#fff",
                  position: "relative",
                  boxShadow: p.highlight
                    ? "0 20px 40px -22px rgba(43,58,103,0.35)"
                    : "none",
                }}
              >
                {p.highlight && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-11px",
                      left: "26px",
                      background: "#C9A15A",
                      color: "#1A1D23",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "3px 10px",
                      borderRadius: "4px",
                      letterSpacing: "0.04em",
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: "15px",
                    marginBottom: "10px",
                  }}
                >
                  {p.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "4px",
                    marginBottom: "22px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Source Serif 4', serif",
                      fontSize: "36px",
                      fontWeight: 600,
                    }}
                  >
                    {p.price}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      color: "#9C9890",
                    }}
                  >
                    {p.period}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "11px",
                    marginBottom: "26px",
                  }}
                >
                  {p.features.map((f) => (
                    <div
                      key={f}
                      style={{
                        display: "flex",
                        gap: "9px",
                        alignItems: "flex-start",
                      }}
                    >
                      <Check
                        size={15}
                        color="#3F7D5C"
                        style={{ flexShrink: 0, marginTop: "2px" }}
                        strokeWidth={2.5}
                      />
                      <span
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "13.5px",
                          color: "#4A4740",
                        }}
                      >
                        {f}
                      </span>
                    </div>
                  ))}
                </div>
                <Button
                  variant={p.variant}
                  style={{ width: "100%" }}
                  onClick={() => navigate("/register")}
                >
                  {p.cta}
                </Button>
              </div>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 860px) { #pricing-grid { grid-template-columns: 1fr !important; } }`}</style>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section style={{ padding: "20px 0 108px", background: "#e7e7e7" }}>
        <div className="deresume-container" style={{ maxWidth: "760px" }}>
          <SectionHeading eyebrow="Questions" title="Frequently asked" />
          <div>
            {faqs.map((f, i) => (
              <div key={f.q} style={{ borderBottom: "1px solid #E4E2DC" }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  style={{
                    width: "100%",
                    background: "none",
                    border: "none",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "20px 2px",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 600,
                      fontSize: "15px",
                      color: "#1A1D23",
                    }}
                  >
                    {f.q}
                  </span>
                  <ChevronDown
                    size={18}
                    color="#9C9890"
                    style={{
                      transform: openFaq === i ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s ease",
                      flexShrink: 0,
                      marginLeft: "16px",
                    }}
                  />
                </button>
                {openFaq === i && (
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "14px",
                      color: "#6B7280",
                      lineHeight: 1.65,
                      padding: "0 2px 22px",
                      maxWidth: "620px",
                    }}
                  >
                    {f.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FINAL CTA ---------------- */}
      <section style={{ padding: "0 0 0", background: "#1A1D23" }}>
        <div
          className="deresume-container"
          style={{ padding: "88px 28px", textAlign: "center" }}
        >
          <h2
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "clamp(28px, 3.6vw, 42px)",
              fontWeight: 600,
              color: "#FAFAF8",
              marginBottom: "16px",
            }}
          >
            Your next opportunity starts with a better resume.
          </h2>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "15.5px",
              color: "#9C9890",
              marginBottom: "34px",
            }}
          >
            Free to start. No credit card required.
          </p>
          <Button
            variant="brass"
            size="lg"
            icon={ArrowRight}
            onClick={() => navigate("/register")}
          >
            Build My Resume
          </Button>
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer
        style={{
          background: "#1A1D23",
          borderTop: "1px solid rgba(250,250,248,0.1)",
        }}
      >
        <div
          className="deresume-container"
          style={{ padding: "56px 28px 32px" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr repeat(4, 1fr)",
              gap: "32px",
              marginBottom: "44px",
            }}
            id="footer-grid"
          >
            <div>
              <div
                style={{
                  fontFamily: "'Source Serif 4', serif",
                  fontWeight: 700,
                  fontSize: "18px",
                  color: "#FAFAF8",
                  marginBottom: "12px",
                }}
              >
                DERE<span style={{ color: "#C9A15A" }}>SUME</span>
              </div>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  color: "#8A8780",
                  lineHeight: 1.6,
                  maxWidth: "220px",
                }}
              >
                An intelligent resume builder for people who'd rather spend time
                applying than formatting.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: ["Resume Builder", "Templates", "AI Tools", "Pricing"],
              },
              {
                title: "Company",
                links: ["About", "Careers", "Blog", "Press"],
              },
              {
                title: "Resources",
                links: [
                  "Help Center",
                  "Resume Examples",
                  "Career Advice",
                  "Guides",
                ],
              },
              {
                title: "Legal",
                links: ["Privacy", "Terms", "Contact", "Security"],
              },
            ].map((col) => (
              <div key={col.title}>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#6B7280",
                    marginBottom: "14px",
                  }}
                >
                  {col.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {col.links.map((l) => (
                    <a
                      key={l}
                      href={
                        {
                          About: "/about",
                          Careers: "/careers",
                          Blog: "/blog",
                          Press: "/press",
                          "Help Center": "/help-center",
                          "Resume Examples": "/resume-examples",
                          "Career Advice": "/career-advice",
                          Guides: "/guides",
                          Privacy: "/privacy",
                          Terms: "/terms",
                          Contact: "/contact",
                          Security: "/security",
                        }[l] || "/"
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(
                          {
                            About: "/about",
                            Careers: "/careers",
                            Blog: "/blog",
                            Press: "/press",
                            "Help Center": "/help-center",
                            "Resume Examples": "/resume-examples",
                            "Career Advice": "/career-advice",
                            Guides: "/guides",
                            Privacy: "/privacy",
                            Terms: "/terms",
                            Contact: "/contact",
                            Security: "/security",
                          }[l] || "/",
                        );
                      }}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "13.5px",
                        color: "#B5B2AA",
                        textDecoration: "none",
                      }}
                    >
                      {l}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              borderTop: "1px solid rgba(250,250,248,0.1)",
              paddingTop: "24px",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "12.5px",
                color: "#6B7280",
              }}
            >
              © 2026 DERESUME. All rights reserved.
            </span>
            <div style={{ display: "flex", gap: "18px" }}>
              {[
                ["Twitter", "https://twitter.com"],
                ["LinkedIn", "https://www.linkedin.com"],
                ["Instagram", "https://www.instagram.com"],
              ].map(([s, url]) => (
                <a
                  key={s}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12.5px",
                    color: "#6B7280",
                    textDecoration: "none",
                  }}
                >
                  {s}
                </a>
              ))}
            </div>
          </div>
        </div>
        <style>{`@media (max-width: 780px) { #footer-grid { grid-template-columns: 1fr 1fr !important; row-gap: 28px; } }`}</style>
      </footer>
    </div>
  );
}
