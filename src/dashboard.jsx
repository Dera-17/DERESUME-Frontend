import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  FileText,
  PlusCircle,
  LayoutTemplate,
  Sparkles,
  Mail,
  BarChart3,
  CreditCard,
  Settings,
  HelpCircle,
  Search,
  Bell,
  ChevronDown,
  Upload,
  Wand2,
  MoreHorizontal,
  Pencil,
  Copy,
  Download,
  Share2,
  Trash2,
  List,
  Grid3x3,
  ArrowUpRight,
  Menu,
  X,
  Check,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  Moon,
  Sun,
  Shield,
  LogOut,
  Clock,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { resumesService } from "./services/resumes";
import {
  dashboardService,
  notificationsService,
  usersService,
  templatesService,
} from "./services/misc";
import { authService } from "./services/auth";
import { api, API_URL } from "./services/api";
import { applyTheme, getStoredTheme } from "./theme";
import CoverLettersPanel from "./components/CoverLettersPanel";
import AIToolsPanel from "./components/AIToolsPanel";
import {
  AnalyticsPanel,
  BillingPanel,
  HelpPanel,
} from "./components/AnalyticsBillingHelp";
import TemplatesPanel from "./components/TemplatesPanel";

/* ---------------------------------------------------------
   DERESUME — User Dashboard
   ink #2B3A67  paper var(--db-paper)  text var(--db-text)  muted var(--db-muted-2)
   line var(--db-border)  brass #C9A15A  good #3F7D5C  warn #B5822A  bad #B54A3F
--------------------------------------------------------- */

const NAV = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "resumes", label: "My Resumes", icon: FileText },
  { key: "create", label: "Create Resume", icon: PlusCircle },
  { key: "templates", label: "Templates", icon: LayoutTemplate },
  { key: "ai", label: "AI Tools", icon: Sparkles },
  { key: "coverletters", label: "Cover Letters", icon: Mail },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "billing", label: "Billing", icon: CreditCard },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "help", label: "Help & Support", icon: HelpCircle },
];

function timeAgo(iso) {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

function mapResume(r) {
  return {
    id: r.id,
    name: r.title,
    template: r.template_id ? "Custom" : "No template",
    updated: timeAgo(r.updated_at),
    completion: r.completion_percentage,
    status: r.status === "active" ? "Active" : "Draft",
  };
}

function Avatar({ size = 32, user }) {
  const initials =
    `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase() ||
    "U";
  const src = user?.profile_image
    ? user.profile_image.startsWith("http")
      ? user.profile_image
      : `${API_URL}${user.profile_image}`
    : null;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#2B3A67",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        fontSize: size * 0.4,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {src ? (
        <img
          src={src}
          alt={
            `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
            "Profile"
          }
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function Button({
  children,
  variant = "outline",
  size = "sm",
  icon: Icon,
  onClick,
  style = {},
  disabled,
}) {
  const [hover, setHover] = useState(false);
  const base = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: size === "sm" ? "12.5px" : "14px",
    padding: size === "sm" ? "8px 14px" : "10px 18px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    cursor: disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent",
    transition: "all 0.15s ease",
    opacity: disabled ? 0.5 : 1,
    whiteSpace: "nowrap",
  };
  const variants = {
    primary: { background: "#2B3A67", color: "#fff" },
    outline: {
      background: "var(--db-panel)",
      color: "var(--db-text)",
      borderColor: "var(--db-scrollbar)",
    },
    ghost: { background: "transparent", color: "var(--db-muted-2)" },
    danger: {
      background: "var(--db-panel)",
      color: "#B54A3F",
      borderColor: "#EFD3CE",
    },
  };
  const hoverBg = {
    primary: "#233056",
    outline: "var(--db-panel-alt)",
    ghost: "var(--db-panel-alt)",
    danger: "#FBEEEC",
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...base,
        ...variants[variant],
        ...(hover && !disabled ? { background: hoverBg[variant] } : {}),
        ...style,
      }}
    >
      {Icon && <Icon size={size === "sm" ? 13 : 15} strokeWidth={2.25} />}
      {children}
    </button>
  );
}

// A real confirmation modal (replaces window.confirm for delete actions),
// so destructive actions get a proper, accessible, on-brand dialog with a
// clearly labeled destructive action rather than a native browser popup.
function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  danger = true,
  busy,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20,22,27,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--db-panel)",
          borderRadius: "10px",
          padding: "24px",
          width: "100%",
          maxWidth: "380px",
          boxShadow: "0 20px 50px -12px var(--db-shadow)",
        }}
      >
        <div
          id="confirm-dialog-title"
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "17px",
            fontWeight: 600,
            color: "var(--db-text)",
            marginBottom: "8px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13.5px",
            color: "var(--db-muted-2)",
            lineHeight: 1.5,
            marginBottom: "22px",
          }}
        >
          {message}
        </div>
        <div
          style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}
        >
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

// New resume creation now requires a real, validated form (name required,
// server also rejects duplicate names) instead of instantly creating an
// "Untitled Resume" on a single click.
function NewResumeModal({ open, onClose, onSubmit, initialTemplateId }) {
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [templates, setTemplates] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setTemplateId(initialTemplateId || "");
    setError("");
    templatesService
      .list()
      .then(setTemplates)
      .catch(() => setTemplates([]));
  }, [open, initialTemplateId]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError("Give your resume a name to continue.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSubmit({ title: clean, templateId: templateId || null });
    } catch (err) {
      setError(err.message || "Could not create the resume.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20,22,27,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
        padding: "16px",
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        style={{
          background: "var(--db-panel)",
          borderRadius: "10px",
          padding: "24px",
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 20px 50px -12px var(--db-shadow)",
        }}
      >
        <div
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "17px",
            fontWeight: 600,
            color: "var(--db-text)",
            marginBottom: "16px",
          }}
        >
          New resume
        </div>
        <FieldRow
          label="Resume name (required)"
          value={title}
          onChange={setTitle}
        />
        <div style={{ marginBottom: "14px" }}>
          <label
            style={{
              display: "block",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              color: "var(--db-muted-2)",
              marginBottom: "6px",
            }}
          >
            Template (optional)
          </label>
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              padding: "9px 12px",
              border: "1px solid var(--db-border)",
              borderRadius: "6px",
              background: "var(--db-input-bg)",
              color: "var(--db-text)",
            }}
          >
            <option value="">Choose later</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.is_premium ? " · Premium" : ""}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <div
            style={{
              color: "#B54A3F",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              marginBottom: "12px",
            }}
          >
            {error}
          </div>
        )}
        <div
          style={{
            display: "flex",
            gap: "10px",
            justifyContent: "flex-end",
            marginTop: "6px",
          }}
        >
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Creating…" : "Create resume"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// "accept and edit existing resumes from user's device" - lets a user
// re-upload a Deresume JSON export (from handleExportResume) as a new,
// fully editable resume, with the same name-validation as manual creation.
function ImportResumeModal({ open, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setTitle("");
    setError("");
  }, [open]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Choose a .json resume file exported from Deresume.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onImport(file, title.trim() || undefined);
    } catch (err) {
      setError(err.message || "Could not import that file.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20,22,27,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
        padding: "16px",
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        style={{
          background: "var(--db-panel)",
          borderRadius: "10px",
          padding: "24px",
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 20px 50px -12px var(--db-shadow)",
        }}
      >
        <div
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "17px",
            fontWeight: 600,
            color: "var(--db-text)",
            marginBottom: "8px",
          }}
        >
          Import from device
        </div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12.5px",
            color: "var(--db-muted)",
            marginBottom: "16px",
          }}
        >
          Upload a resume you previously exported as JSON from Deresume (Resumes
          → ⋯ → Export as JSON).
        </div>
        <div style={{ marginBottom: "14px" }}>
          <input
            type="file"
            accept="application/json"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
            }}
          />
        </div>
        <FieldRow
          label="Rename on import (optional)"
          value={title}
          onChange={setTitle}
        />
        {error && (
          <div
            style={{
              color: "#B54A3F",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              marginBottom: "12px",
            }}
          >
            {error}
          </div>
        )}
        <div
          style={{
            display: "flex",
            gap: "10px",
            justifyContent: "flex-end",
            marginTop: "6px",
          }}
        >
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Importing…" : "Import resume"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div
      style={{
        background: "var(--db-panel)",
        border: "1px solid var(--db-border)",
        borderRadius: "8px",
        padding: "20px",
      }}
    >
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "12.5px",
          color: "var(--db-muted)",
          marginBottom: "10px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "28px",
          fontWeight: 600,
          color: "var(--db-text)",
        }}
      >
        {value}
      </div>
      {sub && (
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12px",
            color: accent || "var(--db-muted)",
            marginTop: "6px",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: "38px",
        height: "22px",
        borderRadius: "11px",
        border: "none",
        cursor: "pointer",
        background: checked ? "#2B3A67" : "var(--db-scrollbar)",
        position: "relative",
        transition: "background 0.2s ease",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "3px",
          left: checked ? "19px" : "3px",
          width: "16px",
          height: "16px",
          borderRadius: "50%",
          background: "var(--db-panel)",
          transition: "left 0.2s ease",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }}
      />
    </button>
  );
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const sectionFromPath = useMemo(() => {
    const value = location.pathname.split("/")[2];
    return NAV.some((item) => item.key === value) ? value : "overview";
  }, [location.pathname]);

  const [active, setActive] = useState(sectionFromPath);

  useEffect(() => {
    setActive(sectionFromPath);
  }, [sectionFromPath]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [view, setView] = useState("grid");
  const [sortBy, setSortBy] = useState("updated");
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null); // { title, message, onConfirm }
  const [confirmBusy, setConfirmBusy] = useState(false);
  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`
    : "";
  const [rawResumes, setRawResumes] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const loadNotifications = useCallback(async () => {
    try {
      const [items, count] = await Promise.all([
        notificationsService.list(),
        notificationsService.unreadCount(),
      ]);
      setNotifications(items || []);
      setUnreadCount(count?.count ?? count?.unread_count ?? 0);
    } catch {}
  }, []);

  const goSection = useCallback(
    (section) => {
      navigate(section === "overview" ? "/dashboard" : `/dashboard/${section}`);
      setMobileNavOpen(false);
    },
    [navigate],
  );

  const loadResumes = useCallback(async () => {
    const data = await resumesService.list();
    setRawResumes(data.map(mapResume));
  }, []);

  const loadOverview = useCallback(async () => {
    const data = await dashboardService.overview();
    setOverview(data);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      await Promise.all([loadResumes(), loadOverview()]);
    } catch (error) {
      setLoadError(error?.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [loadResumes, loadOverview]);

  useEffect(() => {
    loadDashboard();
    loadNotifications();
  }, [loadDashboard, loadNotifications]);

  const [showNewResumeModal, setShowNewResumeModal] = useState(false);
  const [newResumeTemplateId, setNewResumeTemplateId] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);

  // Section: "Resumes should only be created when the user has filled in a
  // filled form with all required fields" - this now opens a small modal
  // (name + template) instead of silently creating "Untitled Resume".
  const handleCreateResume = () => {
    setNewResumeTemplateId(null);
    setShowNewResumeModal(true);
  };

  const submitNewResume = async ({ title, templateId }) => {
    const resume = await resumesService.create(title, templateId || undefined);
    setShowNewResumeModal(false);
    navigate(`/dashboard/builder/${resume.id}`);
  };

  // Section: "accept and edit existing resumes from user's device" - accepts
  // a Deresume JSON export re-uploaded from disk and recreates it as a new,
  // fully editable resume.
  const handleImportResume = async (file, titleOverride) => {
    const text = await file.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(
        "That file isn't valid Deresume JSON. Export a resume first to see the expected format.",
      );
    }
    if (titleOverride) parsed.title = titleOverride;
    const resume = await resumesService.importResume(parsed);
    setShowImportModal(false);
    await Promise.all([loadResumes(), loadOverview()]);
    return resume;
  };

  const handleExportResume = async (id, title) => {
    try {
      const full = await resumesService.get(id);
      const blob = new Blob([JSON.stringify(full, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(title || "resume").replace(/[^\w-]+/g, "_")}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setLoadError(error?.message || "Could not export the resume.");
    }
  };

  const handleEditResume = (id) => navigate(`/dashboard/builder/${id}`);

  const handleDuplicateResume = async (id) => {
    try {
      setLoadError("");
      await resumesService.duplicate(id);
      await Promise.all([loadResumes(), loadOverview()]);
    } catch (error) {
      setLoadError(error?.message || "Could not duplicate the resume.");
    }
  };

  const handleDeleteResume = (id, name) => {
    setConfirmDialog({
      title: "Delete this resume?",
      message: `"${name || "This resume"}" will be permanently deleted. This cannot be undone.`,
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          await resumesService.remove(id);
          await Promise.all([loadResumes(), loadOverview()]);
          setConfirmDialog(null);
        } catch (error) {
          setLoadError(error?.message || "Could not delete the resume.");
          setConfirmDialog(null);
        } finally {
          setConfirmBusy(false);
        }
      },
    });
  };

  const handleDownloadResume = async (id, name) => {
    try {
      setLoadError("");
      await resumesService.downloadPdf(id, `${name || "resume"}.pdf`);
    } catch (error) {
      setLoadError(error?.message || "Could not generate the PDF.");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const filteredResumes = useMemo(() => {
    let list = rawResumes.filter((r) =>
      r.name.toLowerCase().includes(query.toLowerCase()),
    );
    if (sortBy === "completion")
      list = [...list].sort((a, b) => b.completion - a.completion);
    if (sortBy === "name")
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [rawResumes, query, sortBy]);

  return (
    <div
      style={{
        background: "var(--db-bg)",
        minHeight: "100vh",
        color: "var(--db-text)",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { -webkit-font-smoothing: antialiased; }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
        button:focus-visible, a:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(43,58,103,0.25); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: var(--db-scrollbar); border-radius: 4px; }
        .resume-row:hover { background: var(--db-paper); }
        .resume-card:hover { box-shadow: 0 14px 28px -16px var(--db-shadow); transform: translateY(-2px); }
      `}</style>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "232px 1fr",
          minHeight: "100vh",
        }}
        id="dash-grid"
      >
        {/* ---------------- SIDEBAR ---------------- */}
        <aside
          className={`dash-sidebar ${mobileNavOpen ? "open" : ""}`}
          style={{
            backgroundColor: "#1E2438",
            borderRight: "1px solid var(--db-border)",
            padding: "20px 14px",
            display: "flex",
            flexDirection: "column",
            color: "white",
            position: "sticky",
            top: 0,
            height: "100vh",
            alignSelf: "start",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "4px 8px 24px",
            }}
          >
            <div
              style={{
                fontFamily: "'Source Serif 4', serif",
                fontWeight: 700,
                fontSize: "17px",
                color: "#fff",
              }}
            >
              DERE<span style={{ color: "#C9A15A" }}>SUME</span>
            </div>
            <button
              className="mobile-close"
              onClick={() => setMobileNavOpen(false)}
              style={{
                display: "none",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
          </div>
          <nav style={{ flex: 1 }}>
            {NAV.map((n) => (
              <button
                key={n.key}
                onClick={() => {
                  navigate(
                    n.key === "overview" ? "/dashboard" : `/dashboard/${n.key}`,
                  );
                  setMobileNavOpen(false);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "11px",
                  padding: "10px 12px",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  background: active === n.key ? "#c9a05a25" : "transparent",
                  color: active === n.key ? "#C9A15A" : "#c2c2c4",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13.5px",
                  fontWeight: active === n.key ? 600 : 500,
                  marginBottom: "2px",
                  textAlign: "left",
                }}
              >
                <n.icon size={16} strokeWidth={2} />
                {n.label}
              </button>
            ))}
          </nav>
          <div
            style={{
              borderTop: "1px solid var(--db-border)",
              paddingTop: "14px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "14px 8px 4px",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "#C9A15A",
                color: "#1E2438",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 700,
                fontSize: "12px",
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user ? `${user.first_name} ${user.last_name}` : "…"}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "11.5px",
                  color: "var(--db-muted)",
                  textTransform: "capitalize",
                }}
              >
                {user?.plan || "free"} plan
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--db-muted)",
                padding: "4px",
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </aside>

        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* ---------------- TOP BAR ---------------- */}
          <header
            style={{
              height: "60px",
              background: "var(--db-panel)",
              borderBottom: "1px solid var(--db-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
              position: "sticky",
              top: 0,
              zIndex: 30,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flex: 1,
                maxWidth: "420px",
              }}
            >
              {/* <button
                className="mobile-menu-btn"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button> */}
              <button
                className="mobile-menu-btn"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                style={{
                  display: "none",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#B5822A ",
                }}
              >
                <Menu size={20} />
              </button>
              <div style={{ position: "relative", flex: 1 }}>
                <Search
                  size={15}
                  color="var(--db-muted)"
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  placeholder="Search resumes, templates, help…"
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    padding: "9px 12px 9px 34px",
                    border: "1px solid var(--db-border)",
                    borderRadius: "6px",
                    background: "var(--db-paper)",
                    outline: "none",
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setNotificationsOpen((v) => !v)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--db-muted-2)",
                    position: "relative",
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: "absolute",
                        top: -5,
                        right: -6,
                        minWidth: 15,
                        height: 15,
                        borderRadius: 10,
                        background: "#B54A3F",
                        color: "#fff",
                        fontSize: 9,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
                {notificationsOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: 34,
                      width: 320,
                      maxWidth: "calc(100vw - 30px)",
                      background: "var(--db-panel)",
                      border: "1px solid var(--db-border)",
                      borderRadius: 8,
                      boxShadow: "0 18px 40px rgba(26,29,35,.16)",
                      zIndex: 80,
                      padding: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "5px 6px 10px",
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>Notifications</strong>
                      {unreadCount > 0 && (
                        <button
                          onClick={async () => {
                            await notificationsService.markAllRead();
                            await loadNotifications();
                          }}
                          style={{
                            border: 0,
                            background: "none",
                            color: "#2B3A67",
                            fontSize: 11.5,
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div
                        style={{
                          padding: "18px 8px",
                          color: "var(--db-muted)",
                          fontSize: 12.5,
                        }}
                      >
                        You're all caught up.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          onClick={async () => {
                            if (!n.is_read)
                              await notificationsService.markRead(n.id);
                            await loadNotifications();
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            border: 0,
                            background: n.is_read ? "#fff" : "#F5F6FA",
                            padding: "10px 8px",
                            borderRadius: 6,
                            cursor: "pointer",
                            marginBottom: 3,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12.5,
                              fontWeight: n.is_read ? 500 : 700,
                            }}
                          >
                            {n.title || n.message || "Notification"}
                          </div>
                          {n.message && n.title && (
                            <div
                              style={{
                                color: "var(--db-muted-2)",
                                fontSize: 11.5,
                                marginTop: 3,
                              }}
                            >
                              {n.message}
                            </div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "#C9A15A",
                    color: "#1E2438",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 700,
                    fontSize: "12px",
                  }}
                >
                  {initials}
                </div>
                <ChevronDown
                  size={14}
                  color="var(--db-muted)"
                  className="hide-sm"
                />
              </div>
            </div>
          </header>

          {/* ---------------- CONTENT ---------------- */}
          <main style={{ padding: "28px 32px", flex: 1 }}>
            {loadError && !loading && (
              <div
                role="alert"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "16px",
                  padding: "11px 14px",
                  marginBottom: "18px",
                  background: "#FBEEEC",
                  border: "1px solid #EFD3CE",
                  borderRadius: "7px",
                  color: "#8E3D35",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12.5px",
                }}
              >
                <span>{loadError}</span>
                <button
                  onClick={loadDashboard}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#8E3D35",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Retry
                </button>
              </div>
            )}
            {loading ? (
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  color: "var(--db-muted)",
                  padding: "40px 0",
                }}
              >
                Loading…
              </div>
            ) : (
              <>
                {active === "overview" && (
                  <OverviewPanel
                    goSection={goSection}
                    user={user}
                    overview={overview}
                    onCreateResume={handleCreateResume}
                    onEditResume={handleEditResume}
                  />
                )}
                {active === "resumes" && (
                  <ResumesPanel
                    resumes={filteredResumes}
                    view={view}
                    setView={setView}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    query={query}
                    setQuery={setQuery}
                    openMenu={openMenu}
                    setOpenMenu={setOpenMenu}
                    onCreate={handleCreateResume}
                    onImport={() => setShowImportModal(true)}
                    onEdit={handleEditResume}
                    onDuplicate={handleDuplicateResume}
                    onDelete={handleDeleteResume}
                    onDownload={handleDownloadResume}
                    onExport={handleExportResume}
                  />
                )}
                {active === "settings" && <SettingsPanel user={user} />}
                {active === "create" && (
                  <CreateRedirect onCreateResume={handleCreateResume} />
                )}
                {active === "coverletters" && <CoverLettersPanel />}
                {active === "ai" && <AIToolsPanel />}
                {active === "analytics" && <AnalyticsPanel />}
                {active === "billing" && <BillingPanel />}
                {active === "help" && <HelpPanel />}
                {active === "templates" && (
                  <TemplatesPanel
                    user={user}
                    onUseTemplate={(templateId, opts) => {
                      if (opts?.requiresUpgrade) {
                        navigate("/dashboard/billing");
                        return;
                      }
                      setNewResumeTemplateId(templateId);
                      setShowNewResumeModal(true);
                    }}
                  />
                )}
                {![
                  "overview",
                  "resumes",
                  "settings",
                  "create",
                  "coverletters",
                  "ai",
                  "analytics",
                  "billing",
                  "help",
                  "templates",
                ].includes(active) && (
                  <PlaceholderPanel
                    label={NAV.find((n) => n.key === active)?.label}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <style>{`
  @media (max-width: 900px) {
    #dash-grid {
      grid-template-columns: 1fr !important;
    }

    .dash-sidebar {
      position: fixed !important;
      top: 0 !important;
      left: -260px !important;
      bottom: 0 !important;
      width: 232px !important;
      height: 100vh !important;
      z-index: 1000 !important;
      transition: left 0.25s ease !important;
      overflow-y: auto !important;
      box-shadow: 0 0 40px rgba(0,0,0,0.2);
    }

    .dash-sidebar.open {
      left: 0 !important;
    }

    .mobile-close,
    .mobile-menu-btn {
      display: flex !important;
      align-items: center;
      justify-content: center;
    }

    .hide-sm {
      display: none !important;
    }
  }

  @media (min-width: 901px) {
    .mobile-menu-btn,
    .mobile-close {
      display: none !important;
    }
  }
`}</style>
      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        busy={confirmBusy}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => (!confirmBusy ? setConfirmDialog(null) : null)}
      />
      <NewResumeModal
        open={showNewResumeModal}
        onClose={() => setShowNewResumeModal(false)}
        onSubmit={submitNewResume}
        initialTemplateId={newResumeTemplateId}
      />
      <ImportResumeModal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImportResume}
      />
    </div>
  );
}

/* ---------------- OVERVIEW ---------------- */
function OverviewPanel({
  goSection,
  user,
  overview,
  onCreateResume,
  onEditResume,
}) {
  const firstName = user?.first_name || "there";
  const stats = overview || {
    total_resumes: 0,
    draft_resumes: 0,
    average_profile_completeness: 0,
    ai_usage_total: 0,
    current_plan: "free",
    recent_resumes: [],
  };
  const recent = stats.recent_resumes || [];

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "26px",
          fontWeight: 600,
          marginBottom: "4px",
        }}
      >
        Welcome back, {firstName}
      </h1>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "14px",
          color: "var(--db-muted)",
          marginBottom: "28px",
        }}
      >
        Here's where your job search stands today.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "36px",
        }}
        id="stats-grid"
      >
        <StatCard
          label="Resumes"
          value={String(stats.total_resumes)}
          sub={`${stats.draft_resumes} draft${stats.draft_resumes === 1 ? "" : "s"} in progress`}
        />
        <StatCard
          label="Cover letters"
          value={String(stats.cover_letters ?? 0)}
          sub=""
          accent="#3F7D5C"
        />
        <StatCard
          label="Profile completeness"
          value={`${stats.average_profile_completeness}%`}
          sub="Average across resumes"
          accent="#B5822A"
        />
        <StatCard
          label="AI generations used"
          value={String(stats.ai_usage_total)}
          sub={`${stats.current_plan} plan`}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr 1fr",
          gap: "12px",
          marginBottom: "40px",
        }}
        id="actions-grid"
      >
        {[
          ["Create Resume", PlusCircle, "resumes", onCreateResume],
          [
            "Upload Resume",
            Upload,
            "resumes",
            () => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = ".pdf,.doc,.docx";
              input.onchange = () => {
                if (input.files?.[0]) {
                  window.alert(
                    "Resume upload is selected, but the current API does not expose a resume-import endpoint yet. We’ll connect this to the backend in the Resume Builder integration.",
                  );
                }
              };
              input.click();
            },
          ],
          ["Use AI", Wand2, "ai", null],
          ["Browse Templates", LayoutTemplate, "templates", null],
        ].map(([label, Icon, target, action]) => (
          <button
            key={label}
            onClick={() => (action ? action() : goSection(target))}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "10px",
              background: "var(--db-panel)",
              border: "1px solid var(--db-border)",
              borderRadius: "8px",
              padding: "18px",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            <Icon size={18} color="#2B3A67" strokeWidth={2} />
            <span
              style={{
                fontSize: "13.5px",
                fontWeight: 600,
                color: "var(--db-text)",
              }}
            >
              {label}
            </span>
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h2
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          Recent resumes
        </h2>
        <button
          onClick={() => goSection("resumes")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            color: "#2B3A67",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          View all <ArrowUpRight size={13} />
        </button>
      </div>
      <div
        style={{
          background: "var(--db-panel)",
          border: "1px solid var(--db-border)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        {recent.length === 0 ? (
          <div
            style={{
              padding: "28px 20px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              color: "var(--db-muted)",
              textAlign: "center",
            }}
          >
            No resumes yet.{" "}
            <button
              onClick={onCreateResume}
              style={{
                background: "none",
                border: "none",
                color: "#2B3A67",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Create your first one
            </button>
            .
          </div>
        ) : (
          recent.slice(0, 3).map((r, i) => (
            <div
              key={r.id}
              className="resume-row"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px",
                borderBottom:
                  i < recent.length - 1 && i < 2
                    ? "1px solid var(--db-border)"
                    : "none",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  minWidth: 0,
                }}
              >
                <FileText
                  size={17}
                  color="var(--db-muted)"
                  style={{ flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13.5px",
                      fontWeight: 600,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "12px",
                      color: "var(--db-muted)",
                    }}
                  >
                    {r.completion_percentage}% complete · Updated{" "}
                    {timeAgo(r.updated_at)}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                icon={Pencil}
                onClick={() => onEditResume(r.id)}
              >
                Edit
              </Button>
            </div>
          ))
        )}
      </div>
      <style>{`
        @media (max-width: 900px) { #stats-grid { grid-template-columns: 1fr 1fr !important; row-gap: 12px; } #actions-grid { grid-template-columns: 1fr 1fr !important; row-gap: 12px; } }
      `}</style>
    </div>
  );
}

/* ---------------- RESUMES ---------------- */
function ResumesPanel({
  resumes,
  view,
  setView,
  sortBy,
  setSortBy,
  query,
  setQuery,
  openMenu,
  setOpenMenu,
  onCreate,
  onImport,
  onEdit,
  onDuplicate,
  onDelete,
  onDownload,
  onExport,
}) {
  const statusColor = {
    Active: { bg: "#EAF4EE", text: "#3F7D5C" },
    Draft: { bg: "#FBF3E6", text: "#B5822A" },
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "22px",
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "24px",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            My Resumes
          </h1>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              color: "var(--db-muted)",
            }}
          >
            {resumes.length} resumes
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <Button variant="outline" icon={Upload} onClick={onImport}>
            Import from device
          </Button>
          <Button variant="primary" icon={PlusCircle} onClick={onCreate}>
            Create Resume
          </Button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div style={{ position: "relative", width: "260px", maxWidth: "100%" }}>
          <Search
            size={14}
            color="var(--db-muted)"
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resumes"
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              padding: "8px 10px 8px 30px",
              border: "1px solid var(--db-border)",
              borderRadius: "6px",
              outline: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              padding: "8px 10px",
              border: "1px solid var(--db-border)",
              borderRadius: "6px",
              background: "var(--db-panel)",
              color: "#4A4740",
            }}
          >
            <option value="updated">Sort: Last updated</option>
            <option value="completion">Sort: Completion</option>
            <option value="name">Sort: Name</option>
          </select>
          <div
            style={{
              display: "flex",
              border: "1px solid var(--db-border)",
              borderRadius: "6px",
              overflow: "hidden",
            }}
          >
            <button
              onClick={() => setView("grid")}
              style={{
                padding: "8px 10px",
                border: "none",
                cursor: "pointer",
                background: view === "grid" ? "#EEF0F7" : "#fff",
                color: view === "grid" ? "#2B3A67" : "var(--db-muted)",
              }}
            >
              <Grid3x3 size={15} />
            </button>
            <button
              onClick={() => setView("list")}
              style={{
                padding: "8px 10px",
                border: "none",
                cursor: "pointer",
                background: view === "list" ? "#EEF0F7" : "#fff",
                color: view === "list" ? "#2B3A67" : "var(--db-muted)",
                borderLeft: "1px solid var(--db-border)",
              }}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {resumes.length === 0 ? (
        <EmptyState onCreate={onCreate} />
      ) : view === "grid" ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "18px",
          }}
          id="resume-grid"
        >
          {resumes.map((r) => (
            <div
              key={r.id}
              className="resume-card"
              style={{
                background: "var(--db-panel)",
                border: "1px solid var(--db-border)",
                borderRadius: "8px",
                overflow: "hidden",
                transition: "all 0.18s ease",
                position: "relative",
              }}
            >
              <div
                onClick={() => onEdit(r.id)}
                style={{
                  cursor: "pointer",
                  height: "150px",
                  background: "#F4F2EC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderBottom: "1px solid var(--db-border)",
                }}
              >
                <div
                  style={{
                    width: "84px",
                    height: "112px",
                    background: "var(--db-panel)",
                    border: "1px solid var(--db-border)",
                    boxShadow: "0 6px 14px -8px rgba(26,29,35,0.25)",
                    padding: "10px 8px",
                  }}
                >
                  <div
                    style={{
                      height: "6px",
                      width: "55%",
                      background: "#2B3A67",
                      marginBottom: "5px",
                    }}
                  />
                  <div
                    style={{
                      height: "3px",
                      width: "40%",
                      background: "var(--db-scrollbar)",
                      marginBottom: "8px",
                    }}
                  />
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      style={{
                        height: "3px",
                        width: n === 3 ? "70%" : "100%",
                        background: "var(--db-border-soft)",
                        marginBottom: "3px",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ padding: "14px 16px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "4px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13.5px",
                      fontWeight: 600,
                      lineHeight: 1.3,
                    }}
                  >
                    {r.name}
                  </div>
                  <div style={{ position: "relative" }}>
                    <button
                      onClick={() =>
                        setOpenMenu(openMenu === r.id ? null : r.id)
                      }
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--db-muted)",
                        padding: "2px",
                      }}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                    {openMenu === r.id && (
                      <RowMenu
                        onClose={() => setOpenMenu(null)}
                        onEdit={() => onEdit(r.id)}
                        onDuplicate={() => onDuplicate(r.id)}
                        onDelete={() => onDelete(r.id, r.name)}
                        onDownload={() => onDownload(r.id, r.name)}
                        onExport={() => onExport(r.id, r.name)}
                      />
                    )}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "11.5px",
                    color: "var(--db-muted)",
                    marginBottom: "10px",
                  }}
                >
                  {r.template} · {r.updated}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "11px",
                      padding: "3px 9px",
                      borderRadius: "10px",
                      background: statusColor[r.status].bg,
                      color: statusColor[r.status].text,
                      fontWeight: 600,
                    }}
                  >
                    {r.status}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "11.5px",
                      color: "var(--db-muted)",
                    }}
                  >
                    {r.completion}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            background: "var(--db-panel)",
            border: "1px solid var(--db-border)",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          {resumes.map((r, i) => (
            <div
              key={r.id}
              className="resume-row"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "14px 20px",
                borderBottom:
                  i < resumes.length - 1
                    ? "1px solid var(--db-border)"
                    : "none",
              }}
            >
              <FileText
                size={16}
                color="var(--db-muted)"
                style={{ flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    fontWeight: 600,
                  }}
                >
                  {r.name}
                </div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    color: "var(--db-muted)",
                  }}
                >
                  {r.template} · Updated {r.updated}
                </div>
              </div>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "11px",
                  padding: "3px 9px",
                  borderRadius: "10px",
                  background: statusColor[r.status].bg,
                  color: statusColor[r.status].text,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
                className="hide-sm"
              >
                {r.status}
              </span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  color: "var(--db-muted)",
                  width: "38px",
                  flexShrink: 0,
                }}
                className="hide-sm"
              >
                {r.completion}%
              </span>
              <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                <Button
                  variant="ghost"
                  icon={Pencil}
                  onClick={() => onEdit(r.id)}
                >
                  Edit
                </Button>
                <div style={{ position: "relative" }}>
                  <button
                    onClick={() => setOpenMenu(openMenu === r.id ? null : r.id)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--db-muted)",
                      padding: "6px",
                    }}
                  >
                    <MoreHorizontal size={16} />
                  </button>
                  {openMenu === r.id && (
                    <RowMenu
                      onClose={() => setOpenMenu(null)}
                      onEdit={() => onEdit(r.id)}
                      onDuplicate={() => onDuplicate(r.id)}
                      onDelete={() => onDelete(r.id, r.name)}
                      onDownload={() => onDownload(r.id, r.name)}
                      onExport={() => onExport(r.id, r.name)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@media (max-width: 900px) { #resume-grid { grid-template-columns: 1fr 1fr !important; } } @media (max-width: 560px) { #resume-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function RowMenu({
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onDownload,
  onExport,
}) {
  const items = [
    ["Edit", Pencil, onEdit],
    ["Duplicate", Copy, onDuplicate],
    ["Download PDF", Download, onDownload],
    ["Export as JSON", FileText, onExport],
    ["Delete", Trash2, onDelete],
  ];
  return (
    <div
      onMouseLeave={onClose}
      style={{
        position: "absolute",
        right: 0,
        top: "28px",
        background: "var(--db-panel)",
        border: "1px solid var(--db-border)",
        borderRadius: "8px",
        boxShadow: "0 12px 28px -12px rgba(26,29,35,0.25)",
        width: "168px",
        zIndex: 20,
        padding: "6px",
      }}
    >
      {items.map(([label, Icon, handler]) => (
        <button
          key={label}
          onClick={() => {
            handler && handler();
            onClose();
          }}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "8px 10px",
            background: "none",
            border: "none",
            cursor: "pointer",
            borderRadius: "5px",
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            color: label === "Delete" ? "#B54A3F" : "var(--db-text)",
            textAlign: "left",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#F4F2EC")}
          onMouseLeaveCapture={(e) =>
            (e.currentTarget.style.background = "none")
          }
        >
          <Icon size={14} /> {label}
        </button>
      ))}
    </div>
  );
}

function EmptyState({ onCreate }) {
  return (
    <div
      style={{
        background: "var(--db-panel)",
        border: "1px dashed var(--db-scrollbar)",
        borderRadius: "8px",
        padding: "60px 20px",
        textAlign: "center",
      }}
    >
      <FileText
        size={28}
        color="var(--db-scrollbar)"
        style={{ marginBottom: "14px" }}
      />
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "14px",
          fontWeight: 600,
          marginBottom: "6px",
        }}
      >
        No resumes yet
      </div>
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          color: "var(--db-muted)",
          marginBottom: "18px",
        }}
      >
        Create your first resume to get started.
      </div>
      {onCreate && (
        <Button variant="primary" icon={PlusCircle} onClick={onCreate}>
          Create Resume
        </Button>
      )}
    </div>
  );
}

function CreateRedirect({ onCreateResume }) {
  useEffect(() => {
    onCreateResume();
  }, [onCreateResume]);
  return (
    <div
      style={{ fontFamily: "'Inter', sans-serif", color: "var(--db-muted)" }}
    >
      Creating your resume…
    </div>
  );
}

function PlaceholderPanel({ label }) {
  return (
    <div
      style={{
        background: "var(--db-panel)",
        border: "1px dashed var(--db-scrollbar)",
        borderRadius: "8px",
        padding: "60px 20px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "18px",
          fontWeight: 600,
          marginBottom: "6px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          color: "var(--db-muted)",
        }}
      >
        This section follows in a later pass — overview, resumes and settings
        are built out first.
      </div>
    </div>
  );
}

/* ---------------- SETTINGS ---------------- */
function SettingsPanel({ user }) {
  const navigate = useNavigate();
  const { logout, refreshUser } = useAuth();
  const [tab, setTab] = useState("profile");
  const [theme, setTheme] = useState(getStoredTheme);
  const [showPw, setShowPw] = useState(false);
  const [notifs, setNotifs] = useState(() =>
    JSON.parse(
      localStorage.getItem("deresume_notification_preferences") ||
        '{"resumeViewed":true,"aiCredits":true,"product":false}',
    ),
  );
  const [publicResumes, setPublicResumes] = useState(
    () => localStorage.getItem("deresume_public_resumes") !== "false",
  );
  const [analytics, setAnalytics] = useState(
    () => localStorage.getItem("deresume_analytics") !== "false",
  );
  // Applies the theme to <html> immediately (so the whole dashboard shell
  // reacts, not just this panel) and persists it for next visit.
  useEffect(() => applyTheme(theme), [theme]);
  useEffect(
    () =>
      localStorage.setItem(
        "deresume_notification_preferences",
        JSON.stringify(notifs),
      ),
    [notifs],
  );
  useEffect(
    () =>
      localStorage.setItem("deresume_public_resumes", String(publicResumes)),
    [publicResumes],
  );
  useEffect(
    () => localStorage.setItem("deresume_analytics", String(analytics)),
    [analytics],
  );

  const [profile, setProfile] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
    location: user?.location || "",
  });
  const [profileStatus, setProfileStatus] = useState("");

  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwStatus, setPwStatus] = useState("");
  const [pwError, setPwError] = useState("");

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const avatarInputRef = React.useRef(null);

  const [sessions, setSessions] = useState([]);
  const [sessionsError, setSessionsError] = useState("");
  const [activity, setActivity] = useState([]);
  const [securityLoading, setSecurityLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const loadSecurity = useCallback(async () => {
    setSecurityLoading(true);
    setSessionsError("");
    try {
      const [s, a] = await Promise.all([
        usersService.listSessions(),
        usersService.activity(),
      ]);
      setSessions(s);
      setActivity(a);
    } catch (e) {
      setSessionsError(e.message || "Could not load security details.");
    } finally {
      setSecurityLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "security") loadSecurity();
  }, [tab, loadSecurity]);

  const handleAvatarPick = () => avatarInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAvatarError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Please choose a JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Image must be smaller than 5MB.");
      return;
    }
    setAvatarBusy(true);
    try {
      await usersService.uploadAvatar(file);
      await refreshUser();
    } catch (err) {
      setAvatarError(err.message || "Could not upload that image.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    setAvatarError("");
    try {
      await usersService.removeAvatar();
      await refreshUser();
    } catch (err) {
      setAvatarError(err.message || "Could not remove your photo.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleSignOutDevice = (session) => {
    setConfirmDialog({
      title: "Sign out this device?",
      message: `You'll be signed out of "${session.device_label}". They'll need to log in again there.`,
      confirmLabel: "Sign out device",
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          await usersService.revokeSession(session.id);
          await loadSecurity();
        } catch (e) {
          setSessionsError(e.message || "Could not sign out that device.");
        } finally {
          setConfirmBusy(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  const saveProfile = async () => {
    setProfileStatus("saving");
    try {
      await api.put("/api/users/me", profile);
      await refreshUser();
      setProfileStatus("saved");
      setTimeout(() => setProfileStatus(""), 2000);
    } catch (e) {
      setProfileStatus("error");
    }
  };

  const updatePassword = async () => {
    setPwError("");
    if (!pw.current) {
      setPwError("Enter your current password.");
      return;
    }
    if (!pw.next || pw.next.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    setPwStatus("saving");
    try {
      await authService.changePassword(pw.current, pw.next);
      setPw({ current: "", next: "" });
      setPwStatus("saved");
      setTimeout(() => setPwStatus(""), 2000);
    } catch (e) {
      setPwStatus("");
      setPwError(e.message || "Could not update your password.");
    }
  };

  const deleteAccount = () => {
    setConfirmDialog({
      title: "Delete your account?",
      message:
        "This permanently deletes your account, resumes, and cover letters. This cannot be undone.",
      confirmLabel: "Delete account",
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          await api.delete("/api/users/me");
          await logout();
          navigate("/");
        } catch (e) {
          setSessionsError(e.message || "Could not delete your account.");
          setConfirmBusy(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  const tabs = [
    ["profile", "Profile"],
    ["account", "Account"],
    ["preferences", "Preferences"],
    ["privacy", "Privacy"],
    ["security", "Security"],
  ];

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "24px",
          fontWeight: 600,
          marginBottom: "22px",
        }}
      >
        Settings
      </h1>
      <div
        style={{
          display: "flex",
          gap: "4px",
          borderBottom: "1px solid var(--db-border)",
          marginBottom: "28px",
          overflowX: "auto",
        }}
      >
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              padding: "10px 16px",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              color: tab === key ? "#2B3A67" : "var(--db-muted)",
              borderBottom:
                tab === key ? "2px solid #2B3A67" : "2px solid transparent",
              marginBottom: "-1px",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: "560px" }}>
        {tab === "profile" && (
          <Card>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                marginBottom: "22px",
              }}
            >
              <Avatar size={56} user={user} />
              <div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={handleAvatarChange}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <Button
                    variant="outline"
                    onClick={handleAvatarPick}
                    disabled={avatarBusy}
                  >
                    {avatarBusy ? "Uploading…" : "Change photo"}
                  </Button>
                  {user?.profile_image && (
                    <Button
                      variant="outline"
                      onClick={handleRemoveAvatar}
                      disabled={avatarBusy}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "11.5px",
                    color: avatarError ? "#B54A3F" : "var(--db-muted)",
                    marginTop: "6px",
                  }}
                >
                  {avatarError || "JPEG, PNG or WEBP · up to 5MB"}
                </div>
              </div>
            </div>
            <FieldRow
              label="First name"
              value={profile.first_name}
              onChange={(v) => setProfile((p) => ({ ...p, first_name: v }))}
            />
            <FieldRow
              label="Last name"
              value={profile.last_name}
              onChange={(v) => setProfile((p) => ({ ...p, last_name: v }))}
            />
            <FieldRow
              label="Email"
              defaultValue={user?.email || ""}
              type="email"
            />
            <FieldRow
              label="Phone"
              value={profile.phone}
              onChange={(v) => setProfile((p) => ({ ...p, phone: v }))}
            />
            <FieldRow
              label="Location"
              value={profile.location}
              onChange={(v) => setProfile((p) => ({ ...p, location: v }))}
            />
            <Button
              variant="primary"
              style={{ marginTop: "8px" }}
              onClick={saveProfile}
            >
              {profileStatus === "saving"
                ? "Saving…"
                : profileStatus === "saved"
                  ? "Saved ✓"
                  : "Save changes"}
            </Button>
          </Card>
        )}

        {tab === "account" && (
          <>
            <Card title="Change password">
              <FieldRow
                label="Current password"
                type={showPw ? "text" : "password"}
                value={pw.current}
                onChange={(v) => setPw((p) => ({ ...p, current: v }))}
              />
              <FieldRow
                label="New password"
                type={showPw ? "text" : "password"}
                value={pw.next}
                onChange={(v) => setPw((p) => ({ ...p, next: v }))}
              />
              <button
                onClick={() => setShowPw(!showPw)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--db-muted-2)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12.5px",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  marginBottom: "16px",
                }}
              >
                {showPw ? <EyeOff size={13} /> : <Eye size={13} />}{" "}
                {showPw ? "Hide" : "Show"} passwords
              </button>
              {pwError && (
                <div
                  style={{
                    color: "#B54A3F",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                  }}
                >
                  {pwError}
                </div>
              )}
              <Button variant="primary" onClick={updatePassword}>
                {pwStatus === "saving"
                  ? "Updating…"
                  : pwStatus === "saved"
                    ? "Updated ✓"
                    : "Update password"}
              </Button>
            </Card>
            <Card title="Delete account">
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  color: "var(--db-muted-2)",
                  lineHeight: 1.6,
                  marginBottom: "14px",
                }}
              >
                This permanently deletes your account, resumes, and cover
                letters. This can't be undone.
              </p>
              <Button variant="danger" icon={Trash2} onClick={deleteAccount}>
                Delete account
              </Button>
            </Card>
          </>
        )}

        {tab === "preferences" && (
          <Card title="Theme">
            <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
              {[
                ["light", "Light", Sun],
                ["dark", "Dark", Moon],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    padding: "18px",
                    border:
                      theme === key
                        ? "1.5px solid #2B3A67"
                        : "1px solid var(--db-border)",
                    borderRadius: "8px",
                    cursor: "pointer",
                    background: theme === key ? "#EEF0F7" : "#fff",
                  }}
                >
                  <Icon
                    size={18}
                    color={theme === key ? "#2B3A67" : "var(--db-muted)"}
                  />
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: theme === key ? "#2B3A67" : "#4A4740",
                    }}
                  >
                    {label}
                  </span>
                </button>
              ))}
            </div>
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                fontWeight: 600,
                marginBottom: "12px",
              }}
            >
              Notification preferences
            </div>
            <ToggleRow
              label="Resume viewed"
              desc="Notify when someone opens your shared resume"
              checked={notifs.resumeViewed}
              onChange={(v) => setNotifs((n) => ({ ...n, resumeViewed: v }))}
            />
            <ToggleRow
              label="AI credits low"
              desc="Notify when usage nears your monthly limit"
              checked={notifs.aiCredits}
              onChange={(v) => setNotifs((n) => ({ ...n, aiCredits: v }))}
            />
            <ToggleRow
              label="Product updates"
              desc="Occasional news about new features"
              checked={notifs.product}
              onChange={(v) => setNotifs((n) => ({ ...n, product: v }))}
              last
            />
          </Card>
        )}

        {tab === "privacy" && (
          <Card>
            <ToggleRow
              label="Allow public resume links"
              desc="Turn off to disable all shared resume URLs"
              checked={publicResumes}
              onChange={setPublicResumes}
            />
            <ToggleRow
              label="Collect view analytics"
              desc="Track views and visitors on shared resumes"
              checked={analytics}
              onChange={setAnalytics}
              last
            />
          </Card>
        )}

        {tab === "security" && (
          <>
            <Card title="Active sessions">
              {sessionsError && (
                <div
                  style={{
                    color: "#B54A3F",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                  }}
                >
                  {sessionsError}
                </div>
              )}
              {securityLoading && sessions.length === 0 && (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    color: "var(--db-muted)",
                  }}
                >
                  Loading…
                </div>
              )}
              {!securityLoading && sessions.length === 0 && !sessionsError && (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    color: "var(--db-muted)",
                  }}
                >
                  No active sessions found.
                </div>
              )}
              {sessions.map((s, i) => {
                const Icon = /iphone|ipad|android/i.test(s.device_label || "")
                  ? Smartphone
                  : Monitor;
                return (
                  <div
                    key={s.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 0",
                      borderBottom:
                        i === sessions.length - 1
                          ? "none"
                          : "1px solid var(--db-border-soft)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <Icon size={17} color="var(--db-muted-2)" />
                      <div>
                        <div
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: "13px",
                            fontWeight: 600,
                          }}
                        >
                          {s.device_label}{" "}
                          {s.current && (
                            <span style={{ color: "#3F7D5C", fontWeight: 600 }}>
                              · This device
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: "12px",
                            color: "var(--db-muted)",
                          }}
                        >
                          {s.ip_address || "Unknown location"} · last active{" "}
                          {s.last_active_at
                            ? new Date(s.last_active_at).toLocaleString()
                            : "just now"}
                        </div>
                      </div>
                    </div>
                    {!s.current && (
                      <button
                        onClick={() => handleSignOutDevice(s)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#B54A3F",
                          cursor: "pointer",
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "12.5px",
                          fontWeight: 600,
                        }}
                      >
                        Sign out
                      </button>
                    )}
                  </div>
                );
              })}
            </Card>
            <Card title="Recent login activity">
              {!securityLoading && activity.length === 0 && (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    color: "var(--db-muted)",
                  }}
                >
                  No recent activity yet.
                </div>
              )}
              {activity.map((l) => (
                <div
                  key={l.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "9px 0",
                  }}
                >
                  <Clock size={14} color="var(--db-muted)" />
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "12.5px",
                      color: "#4A4740",
                    }}
                  >
                    {l.description} ·{" "}
                    {l.created_at
                      ? new Date(l.created_at).toLocaleString()
                      : ""}
                    {l.ip_address ? ` · ${l.ip_address}` : ""}
                  </span>
                  <Shield
                    size={13}
                    color="#3F7D5C"
                    style={{ marginLeft: "auto" }}
                  />
                </div>
              ))}
            </Card>
          </>
        )}
      </div>
      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        busy={confirmBusy}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => (!confirmBusy ? setConfirmDialog(null) : null)}
      />
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div
      style={{
        background: "var(--db-panel)",
        border: "1px solid var(--db-border)",
        borderRadius: "8px",
        padding: "22px",
        marginBottom: "18px",
      }}
    >
      {title && (
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "14px",
            fontWeight: 600,
            marginBottom: "16px",
          }}
        >
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

function FieldRow({ label, defaultValue, value, onChange, type = "text" }) {
  const [focus, setFocus] = useState(false);
  const isControlled = value !== undefined;
  return (
    <div style={{ marginBottom: "14px" }}>
      <label
        style={{
          display: "block",
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          fontWeight: 600,
          color: "var(--db-muted-2)",
          marginBottom: "6px",
        }}
      >
        {label}
      </label>
      <input
        type={type}
        {...(isControlled
          ? { value, onChange: (e) => onChange(e.target.value) }
          : { defaultValue })}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          width: "100%",
          fontFamily: "'Inter', sans-serif",
          fontSize: "13.5px",
          padding: "9px 12px",
          border: "1px solid var(--db-border)",
          borderRadius: "6px",
          outline: "none",
          ...(focus
            ? {
                borderColor: "#2B3A67",
                boxShadow: "0 0 0 3px rgba(43,58,103,0.1)",
              }
            : {}),
        }}
      />
    </div>
  );
}

function ToggleRow({ label, desc, checked, onChange, last }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 0",
        borderBottom: last ? "none" : "1px solid var(--db-border-soft)",
      }}
    >
      <div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13.5px",
            fontWeight: 600,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12px",
            color: "var(--db-muted)",
          }}
        >
          {desc}
        </div>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}
