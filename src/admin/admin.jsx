import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  FileText,
  LayoutTemplate,
  Sparkles,
  CreditCard,
  Receipt,
  MessageSquare,
  BarChart3,
  Bell,
  Shield,
  ScrollText,
  Settings,
  Search,
  ChevronDown,
  Menu,
  X,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Eye,
  Ban,
  RotateCcw,
  Trash2,
  ArrowUpRight,
  Filter,
  ExternalLink,
  LogOut,
  Pencil,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { adminService } from "../services/admin";
import { plansService } from "../services/misc";
import { api } from "../services/api";

/* ---------------------------------------------------------
   DERESUME — Admin Dashboard
   Same family as user-facing product, denser/darker chrome:
   ink #2B3A67  paper #F7F6F2  text #1A1D23  muted #6B7280
   line #E2DFD6  brass #C9A15A  good #3F7D5C  warn #B5822A  bad #B54A3F
   sidebar #1E2438 (near-ink, control-panel feel)
--------------------------------------------------------- */

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "users", label: "Users", icon: Users },
  { key: "resumes", label: "Resumes", icon: FileText },
  { key: "templates", label: "Templates", icon: LayoutTemplate },
  { key: "ai", label: "AI Usage", icon: Sparkles },
  { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { key: "payments", label: "Payments", icon: Receipt },
  { key: "support", label: "Support", icon: MessageSquare },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "admins", label: "Admins", icon: Shield },
  { key: "logs", label: "Activity Logs", icon: ScrollText },
  { key: "settings", label: "Settings", icon: Settings },
];

function Badge({ children, tone = "neutral" }) {
  const tones = {
    good: { bg: "#EAF4EE", color: "#3F7D5C" },
    warn: { bg: "#FBF3E6", color: "#B5822A" },
    bad: { bg: "#FBEEEC", color: "#B54A3F" },
    neutral: { bg: "#EFEDE6", color: "#6B7280" },
    info: { bg: "#EEF0F7", color: "#2B3A67" },
  };
  const t = tones[tone];
  return (
    <span
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: "11px",
        fontWeight: 600,
        padding: "3px 9px",
        borderRadius: "10px",
        background: t.bg,
        color: t.color,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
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
    padding: size === "sm" ? "7px 12px" : "10px 18px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent",
    transition: "all 0.15s ease",
    opacity: disabled ? 0.5 : 1,
    whiteSpace: "nowrap",
  };
  const variants = {
    primary: { background: "#2B3A67", color: "#fff" },
    outline: { background: "#fff", color: "#1A1D23", borderColor: "#D8D5CD" },
    ghost: { background: "transparent", color: "#6B7280" },
    danger: { background: "#fff", color: "#B54A3F", borderColor: "#EFD3CE" },
  };
  const hoverBg = {
    primary: "#233056",
    outline: "#F2F0EA",
    ghost: "#F2F0EA",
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

function Card({ title, sub, children, style = {}, action }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E2DFD6",
        borderRadius: "8px",
        padding: "20px",
        ...style,
      }}
    >
      {(title || action) && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: sub ? "3px" : "16px",
          }}
        >
          {title && (
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              {title}
            </div>
          )}
          {action}
        </div>
      )}
      {sub && (
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12.5px",
            color: "#9C9890",
            marginBottom: "16px",
          }}
        >
          {sub}
        </div>
      )}
      {children}
    </div>
  );
}

function MiniBarChart({ data, color = "#2B3A67", height = 110 }) {
  const max = Math.max(...data.map((d) => d.v));
  return (
    <div
      style={{ display: "flex", alignItems: "flex-end", gap: "8px", height }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${(d.v / max) * (height - 20)}px`,
              background: color,
              borderRadius: "2px 2px 0 0",
            }}
          />
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "9.5px",
              color: "#9C9890",
            }}
          >
            {d.l}
          </span>
        </div>
      ))}
    </div>
  );
}

function AdminShell({ active, setActive, children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`
    : "";

  return (
    <div
      style={{ background: "#F7F6F2", minHeight: "100vh", color: "#1A1D23" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { -webkit-font-smoothing: antialiased; }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(43,58,103,0.25); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: #D8D5CD; border-radius: 4px; }
        .hover-row:hover { background: #FAFAF8; }
        table { border-collapse: collapse; width: 100%; }
        th { text-align: left; font-family: 'Inter', sans-serif; font-size: 11.5px; font-weight: 600; color: #9C9890; padding: 0 12px 10px; border-bottom: 1px solid #E2DFD6; white-space: nowrap; }
        td { font-family: 'Inter', sans-serif; font-size: 12.5px; color: #1A1D23; padding: 12px; border-bottom: 1px solid #EFEDE6; vertical-align: middle; }
        tr:last-child td { border-bottom: none; }
      `}</style>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "224px 1fr",
          minHeight: "100vh",
        }}
        id="admin-grid"
      >
        <aside
          className={`admin-sidebar ${mobileNavOpen ? "open" : ""}`}
          style={{
            background: "#1E2438",
            borderRight: "1px solid var(--db-border)",
            padding: "20px 12px",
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
              padding: "4px 10px 22px",
            }}
          >
            <div
              style={{
                fontFamily: "'Source Serif 4', serif",
                fontWeight: 700,
                fontSize: "15.5px",
                color: "#fff",
              }}
            >
              DERESUME <span style={{ color: "#C9A15A" }}>ADMIN</span>
            </div>
            <button
              className="mobile-close"
              onClick={() => setMobileNavOpen(false)}
              style={{
                display: "none",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#fff",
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
                  setActive(n.key);
                  navigate(
                    n.key === "dashboard" ? "/admin" : `/admin/${n.key}`,
                  );
                  setMobileNavOpen(false);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "9px 11px",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  background:
                    active === n.key ? "rgba(201,161,90,0.14)" : "transparent",
                  color:
                    active === n.key ? "#C9A15A" : "rgba(255,255,255,0.65)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  fontWeight: active === n.key ? 600 : 500,
                  marginBottom: "2px",
                  textAlign: "left",
                }}
              >
                <n.icon size={15} strokeWidth={2} />
                {n.label}
              </button>
            ))}
          </nav>
          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,0.1)",
              paddingTop: "14px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "14px 10px 4px",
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
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "#fff",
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
                  fontSize: "11px",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                Admin
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "rgba(255,255,255,0.6)",
                padding: "4px",
              }}
            >
              <LogOut size={15} />
            </button>
          </div>
        </aside>
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <header
            style={{
              height: "58px",
              background: "#fff",
              borderBottom: "1px solid #E2DFD6",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
              position: "sticky",
              top: 0,
              zIndex: 30,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
              <div
                style={{
                  position: "relative",
                  width: "300px",
                  maxWidth: "50vw",
                }}
                className="hide-sm"
              >
                <Search
                  size={14}
                  color="#9C9890"
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  placeholder="Search users, resumes, tickets…"
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12.5px",
                    padding: "8px 10px 8px 30px",
                    border: "1px solid #E2DFD6",
                    borderRadius: "6px",
                    background: "#F7F6F2",
                    outline: "none",
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Badge tone="good">System healthy</Badge>
              <Bell size={17} color="#6B7280" />
            </div>
          </header>
          <main style={{ padding: "26px 30px", flex: 1 }}>{children}</main>
        </div>
      </div>

      <style>{`
  @media (max-width: 900px) {
    #admin-grid {
      grid-template-columns: 1fr !important;
    }

    .admin-sidebar {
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

    .admin-sidebar.open {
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
    </div>
  );
}

/* ================= OVERVIEW ================= */
function OverviewPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .analytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", color: "#9C9890" }}>
        Loading…
      </div>
    );
  }

  const stats = [
    [
      "Total users",
      String(data.total_users),
      `+${data.new_users_last_7_days} this week`,
      data.new_users_last_7_days > 0,
    ],
    [
      "Total resumes",
      String(data.total_resumes),
      `+${data.new_resumes_last_7_days} this week`,
      data.new_resumes_last_7_days > 0,
    ],
    [
      "Active paid subscriptions",
      String(data.active_paid_subscriptions),
      "",
      null,
    ],
    [
      "Revenue (30d)",
      `$${data.revenue_last_30_days.toLocaleString()}`,
      "",
      null,
    ],
    ["Open support tickets", String(data.open_support_tickets), "", null],
  ];

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "24px",
          fontWeight: 600,
          marginBottom: "4px",
        }}
      >
        Dashboard
      </h1>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13.5px",
          color: "#9C9890",
          marginBottom: "24px",
        }}
      >
        Platform overview as of today.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "14px",
          marginBottom: "24px",
        }}
        id="ov-stats"
      >
        {stats.map(([label, value, sub, up]) => (
          <div
            key={label}
            style={{
              background: "#fff",
              border: "1px solid #E2DFD6",
              borderRadius: "8px",
              padding: "16px",
            }}
          >
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "11.5px",
                color: "#9C9890",
                marginBottom: "8px",
              }}
            >
              {label}
            </div>
            <div
              style={{
                fontFamily: "'Source Serif 4', serif",
                fontSize: "22px",
                fontWeight: 600,
                marginBottom: "5px",
              }}
            >
              {value}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontFamily: "'Inter', sans-serif",
                fontSize: "11px",
                color:
                  up === true
                    ? "#3F7D5C"
                    : up === false
                      ? "#B54A3F"
                      : "#9C9890",
              }}
            >
              {up === true && <TrendingUp size={11} />}
              {up === false && <TrendingDown size={11} />}
              {sub}
            </div>
          </div>
        ))}
      </div>
      <style>{`
        @media (max-width: 1000px) { #ov-stats { grid-template-columns: 1fr 1fr !important; } }
      `}</style>
    </div>
  );
}

/* ================= USERS ================= */
function UsersPanel() {
  const [query, setQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState(null);
  const [selected, setSelected] = useState(null);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (query) params.q = query;
    if (planFilter !== "all") params.plan = planFilter.toLowerCase();
    const res = await adminService.listUsers(params);
    setUsers(res.users);
    setTotal(res.total);
    setLoading(false);
  }, [query, planFilter]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 300);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const toggleStatus = async (u) => {
    const next = u.status === "active" ? "suspended" : "active";
    await adminService.setUserStatus(u.id, next);
    await loadUsers();
  };

  const deleteUser = async (u) => {
    if (!window.confirm(`Delete ${u.email}? This cannot be undone.`)) return;
    await adminService.deleteUser(u.id);
    await loadUsers();
  };

  if (selected)
    return (
      <UserDetail
        userId={selected}
        onBack={() => setSelected(null)}
        onChanged={loadUsers}
      />
    );

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "22px",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            Users
          </h1>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            {total} users
          </p>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "18px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", width: "260px", maxWidth: "100%" }}>
          <Search
            size={14}
            color="#9C9890"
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
            placeholder="Search name or email"
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              padding: "8px 10px 8px 30px",
              border: "1px solid #E2DFD6",
              borderRadius: "6px",
              outline: "none",
            }}
          />
        </div>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12.5px",
            padding: "8px 10px",
            border: "1px solid #E2DFD6",
            borderRadius: "6px",
            background: "#fff",
          }}
        >
          <option value="all">All plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="premium">Premium</option>
        </select>
      </div>
      <Card style={{ padding: 0, overflow: "visible" }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Resumes</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover-row">
                    <td
                      style={{ fontWeight: 600, cursor: "pointer" }}
                      onClick={() => setSelected(u.id)}
                    >
                      {u.first_name} {u.last_name}
                    </td>
                    <td style={{ color: "#6B7280" }}>{u.email}</td>
                    <td>
                      <Badge
                        tone={
                          u.plan === "free"
                            ? "neutral"
                            : u.plan === "pro"
                              ? "info"
                              : "warn"
                        }
                      >
                        {u.plan}
                      </Badge>
                    </td>
                    <td>
                      <Badge tone={u.status === "active" ? "good" : "bad"}>
                        {u.status}
                      </Badge>
                    </td>
                    <td>{u.resume_count}</td>
                    <td style={{ color: "#9C9890" }}>
                      {u.created_at
                        ? new Date(u.created_at).toLocaleDateString(undefined, {
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </td>
                    <td style={{ position: "relative" }}>
                      <button
                        onClick={() =>
                          setOpenMenu(openMenu === u.id ? null : u.id)
                        }
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#9C9890",
                        }}
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      {openMenu === u.id && (
                        <div
                          onMouseLeave={() => setOpenMenu(null)}
                          style={{
                            position: "absolute",
                            right: 0,
                            top: "24px",
                            background: "#fff",
                            border: "1px solid #E2DFD6",
                            borderRadius: "8px",
                            boxShadow: "0 12px 28px -12px rgba(26,29,35,0.25)",
                            width: "170px",
                            zIndex: 20,
                            padding: "6px",
                          }}
                        >
                          {[
                            ["View profile", Eye, () => setSelected(u.id)],
                            [
                              u.status === "active"
                                ? "Suspend user"
                                : "Activate user",
                              Ban,
                              () => toggleStatus(u),
                            ],
                            ["Delete user", Trash2, () => deleteUser(u)],
                          ].map(([label, Icon, handler]) => (
                            <button
                              key={label}
                              onClick={() => {
                                setOpenMenu(null);
                                handler();
                              }}
                              style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "8px 10px",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                borderRadius: "5px",
                                fontFamily: "'Inter', sans-serif",
                                fontSize: "12.5px",
                                color: label.includes("Delete")
                                  ? "#B54A3F"
                                  : "#1A1D23",
                                textAlign: "left",
                              }}
                            >
                              <Icon size={13} /> {label}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function UserDetail({ userId, onBack, onChanged }) {
  const [user, setUser] = useState(null);

  const load = useCallback(() => {
    adminService.getUser(userId).then(setUser);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async () => {
    await adminService.setUserStatus(
      userId,
      user.status === "active" ? "suspended" : "active",
    );
    await load();
    onChanged && onChanged();
  };

  const deleteUser = async () => {
    if (!window.confirm(`Delete ${user.email}? This cannot be undone.`)) return;
    await adminService.deleteUser(userId);
    onChanged && onChanged();
    onBack();
  };

  if (!user)
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", color: "#9C9890" }}>
        Loading…
      </div>
    );

  return (
    <div>
      <button
        onClick={onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "5px",
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#6B7280",
          fontFamily: "'Inter', sans-serif",
          fontSize: "12.5px",
          marginBottom: "18px",
        }}
      >
        ← Back to Users
      </button>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          marginBottom: "22px",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "#2B3A67",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 700,
          }}
        >
          {user.first_name?.[0]}
          {user.last_name?.[0]}
        </div>
        <div>
          <div
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            {user.first_name} {user.last_name}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            {user.email}
          </div>
        </div>
        <Badge tone={user.status === "active" ? "good" : "bad"}>
          {user.status}
        </Badge>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "14px",
          marginBottom: "20px",
        }}
        id="ud-stats"
      >
        {[
          ["Plan", user.plan],
          ["Resumes", user.resume_count],
          ["Role", user.role],
          [
            "Last login",
            user.last_login
              ? new Date(user.last_login).toLocaleString()
              : "Never",
          ],
        ].map(([l, v]) => (
          <div
            key={l}
            style={{
              background: "#fff",
              border: "1px solid #E2DFD6",
              borderRadius: "8px",
              padding: "14px",
            }}
          >
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "11.5px",
                color: "#9C9890",
                marginBottom: "6px",
              }}
            >
              {l}
            </div>
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "15px",
                fontWeight: 600,
              }}
            >
              {v}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <Button variant="outline" icon={Ban} onClick={toggleStatus}>
          {user.status === "active" ? "Suspend user" : "Activate user"}
        </Button>
        <Button variant="danger" icon={Trash2} onClick={deleteUser}>
          Delete user
        </Button>
      </div>
      {user.recent_activity && user.recent_activity.length > 0 && (
        <Card title="Recent activity">
          {user.recent_activity.map((a, i) => (
            <div
              key={i}
              style={{
                padding: "8px 0",
                borderBottom:
                  i < user.recent_activity.length - 1
                    ? "1px solid #EDEBE4"
                    : "none",
                fontFamily: "'Inter', sans-serif",
                fontSize: "12.5px",
              }}
            >
              <span style={{ fontWeight: 600 }}>{a.action}</span>
              {a.description && (
                <span style={{ color: "#9C9890" }}> — {a.description}</span>
              )}
              <span style={{ color: "#9C9890", float: "right" }}>
                {new Date(a.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </Card>
      )}

      <style>{`@media (max-width: 780px) { #ud-stats { grid-template-columns: 1fr 1fr !important; } }`}</style>
    </div>
  );
}

/* ================= RESUMES ================= */
function ResumesPanel() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminService.listResumes();
    setResumes(res.resumes);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removeResume = async (id) => {
    if (!window.confirm("Remove this resume? This cannot be undone.")) return;
    await adminService.deleteResume(id);
    await load();
  };

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "4px",
        }}
      >
        Resumes
      </h1>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          color: "#9C9890",
          marginBottom: "20px",
        }}
      >
        {resumes.length} resumes shown · monitor content and moderate as needed
      </p>
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Resume</th>
                <th>Owner</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : resumes.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No resumes yet.
                  </td>
                </tr>
              ) : (
                resumes.map((r) => (
                  <tr key={r.id} className="hover-row">
                    <td style={{ fontWeight: 600 }}>{r.title}</td>
                    <td style={{ color: "#6B7280" }}>
                      {r.owner_name}{" "}
                      <span style={{ color: "#9C9890" }}>
                        ({r.owner_email})
                      </span>
                    </td>
                    <td style={{ color: "#9C9890" }}>
                      {r.created_at
                        ? new Date(r.created_at).toLocaleDateString()
                        : ""}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "4px" }}>
                        <Button
                          variant="ghost"
                          icon={Trash2}
                          onClick={() => removeResume(r.id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "11.5px",
          color: "#9C9890",
          marginTop: "10px",
        }}
      >
        Removing a resume records an activity log entry with the admin, target
        and timestamp.
      </p>
    </div>
  );
}

/* ================= TEMPLATES (admin) ================= */
function TemplateFormModal({ open, initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        initial || {
          name: "",
          description: "",
          category: "",
          preview: "",
          is_premium: false,
          status: "active",
          sort_order: 1,
          premium_font: "",
          premium_color: "#2B3A67",
          premium_layout: "sidebar",
        },
      );
      setError("");
    }
  }, [open, initial]);

  if (!open) return null;
  const set = (field) => (e) =>
    setForm((f) => ({
      ...f,
      [field]:
        e.target?.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const field = (label, key, type = "text") => (
    <div style={{ marginBottom: "12px" }}>
      <label
        style={{
          display: "block",
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          fontWeight: 600,
          color: "#6B7280",
          marginBottom: "5px",
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={form[key] ?? ""}
        onChange={set(key)}
        style={{
          width: "100%",
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          padding: "8px 10px",
          border: "1px solid #E2DFD6",
          borderRadius: "6px",
        }}
      />
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      setError("Template name is required.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || "Could not save the template.");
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
        zIndex: 300,
        padding: "16px",
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        style={{
          background: "#fff",
          borderRadius: "10px",
          padding: "24px",
          width: "100%",
          maxWidth: "440px",
          maxHeight: "88vh",
          overflowY: "auto",
          boxShadow: "0 20px 50px -12px rgba(26,29,35,0.3)",
        }}
      >
        <div
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "17px",
            fontWeight: 600,
            marginBottom: "16px",
          }}
        >
          {initial ? "Edit template" : "Add template"}
        </div>
        {field("Name (required)", "name")}
        {field("Description", "description")}
        {field("Category", "category")}
        {field("Preview image URL", "preview")}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "14px",
          }}
        >
          <input
            type="checkbox"
            id="tpl-premium"
            checked={!!form.is_premium}
            onChange={set("is_premium")}
          />
          <label
            htmlFor="tpl-premium"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Premium template
          </label>
        </div>
        {form.is_premium && (
          <div
            style={{
              background: "#FBF6EC",
              border: "1px solid #F0E4C8",
              borderRadius: "8px",
              padding: "12px",
              marginBottom: "14px",
            }}
          >
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "11.5px",
                fontWeight: 700,
                color: "#B5822A",
                marginBottom: "10px",
                letterSpacing: "0.03em",
              }}
            >
              PREMIUM FEATURES
            </div>
            {field("Premium font (CSS font-family)", "premium_font")}
            {field("Premium accent color", "premium_color", "color")}
            <div style={{ marginBottom: "4px" }}>
              <label
                style={{
                  display: "block",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#6B7280",
                  marginBottom: "5px",
                }}
              >
                Premium layout
              </label>
              <select
                value={form.premium_layout || "sidebar"}
                onChange={set("premium_layout")}
                style={{
                  width: "100%",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  padding: "8px 10px",
                  border: "1px solid #E2DFD6",
                  borderRadius: "6px",
                }}
              >
                <option value="sidebar">Sidebar</option>
                <option value="two-column">Two-column</option>
                <option value="timeline">Timeline</option>
              </select>
            </div>
          </div>
        )}
        {error && (
          <div
            style={{
              color: "#B54A3F",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              marginBottom: "10px",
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
            marginTop: "10px",
          }}
        >
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function AdminTemplatesPanel() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setTemplates(await adminService.listTemplates());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (t, field) => {
    await adminService.updateTemplate(t.id, {
      name: t.name,
      description: t.description,
      category: t.category,
      preview: t.preview,
      is_premium: field === "is_premium" ? !t.is_premium : t.is_premium,
      status:
        field === "status"
          ? t.status === "active"
            ? "inactive"
            : "active"
          : t.status,
      sort_order: t.sort_order,
      premium_font: t.premium_font,
      premium_color: t.premium_color,
      premium_layout: t.premium_layout,
    });
    await load();
  };

  const removeTemplate = async (id) => {
    await adminService.deleteTemplate(id);
    setConfirmDeleteId(null);
    await load();
  };

  const saveTemplate = async (form) => {
    const payload = {
      name: form.name,
      description: form.description || null,
      category: form.category || null,
      preview: form.preview || null,
      is_premium: !!form.is_premium,
      status: form.status || "active",
      sort_order: Number(form.sort_order) || templates.length + 1,
      premium_font: form.is_premium ? form.premium_font || null : null,
      premium_color: form.is_premium ? form.premium_color || null : null,
      premium_layout: form.is_premium ? form.premium_layout || null : null,
    };
    if (editing) {
      await adminService.updateTemplate(editing.id, payload);
    } else {
      await adminService.createTemplate(payload);
    }
    setFormOpen(false);
    setEditing(null);
    await load();
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          Templates
        </h1>
        <Button
          variant="primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Add template
        </Button>
      </div>
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Name</th>
                <th>Active</th>
                <th>Premium</th>
                <th>Premium features</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : (
                templates.map((t) => (
                  <tr key={t.id}>
                    <td style={{ color: "#9C9890" }}>{t.sort_order}</td>
                    <td style={{ fontWeight: 600 }}>{t.name}</td>
                    <td>
                      <button
                        onClick={() => toggle(t, "status")}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                        }}
                      >
                        {t.status === "active" ? (
                          <CheckCircle2 size={17} color="#3F7D5C" />
                        ) : (
                          <XCircle size={17} color="#D8D5CD" />
                        )}
                      </button>
                    </td>
                    <td>
                      <button
                        onClick={() => toggle(t, "is_premium")}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <Badge tone={t.is_premium ? "warn" : "neutral"}>
                          {t.is_premium ? "Premium" : "Free"}
                        </Badge>
                      </button>
                    </td>
                    <td style={{ fontSize: "11.5px", color: "#6B7280" }}>
                      {t.is_premium
                        ? [t.premium_font, t.premium_color, t.premium_layout]
                            .filter(Boolean)
                            .join(" · ") || "—"
                        : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "4px" }}>
                        <Button
                          variant="ghost"
                          icon={Pencil}
                          onClick={() => {
                            setEditing(t);
                            setFormOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                        {confirmDeleteId === t.id ? (
                          <>
                            <Button
                              variant="danger"
                              onClick={() => removeTemplate(t.id)}
                            >
                              Confirm
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="ghost"
                            icon={Trash2}
                            onClick={() => setConfirmDeleteId(t.id)}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <TemplateFormModal
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={saveTemplate}
      />
    </div>
  );
}

/* ================= AI USAGE ================= */
function AIUsagePanel() {
  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "12px",
        }}
      >
        AI Usage
      </h1>
      <Card>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            color: "#6B7280",
            lineHeight: 1.6,
          }}
        >
          Per-user AI usage is tracked in the <code>ai_usage</code> table and
          shown on each user's profile. A platform-wide aggregation endpoint
          isn't built yet — add a <code>GET /api/admin/ai-usage</code> route
          that groups <code>ai_usage</code> by feature to power this view with
          real numbers.
        </p>
      </Card>
    </div>
  );
}

/* ================= SUBSCRIPTIONS ================= */
function SubscriptionsPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .listSubscriptions()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data)
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", color: "#9C9890" }}>
        Loading…
      </div>
    );

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        Subscriptions
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "14px",
          marginBottom: "22px",
        }}
        id="sub-grid"
      >
        {["free", "pro", "premium"].map((plan) => {
          const entry = data.by_plan.find((p) => p.plan === plan);
          return (
            <Card key={plan}>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12.5px",
                  color: "#9C9890",
                  marginBottom: "8px",
                  textTransform: "capitalize",
                }}
              >
                {plan} plan
              </div>
              <div
                style={{
                  fontFamily: "'Source Serif 4', serif",
                  fontSize: "24px",
                  fontWeight: 600,
                }}
              >
                {entry ? entry.count.toLocaleString() : 0}
              </div>
            </Card>
          );
        })}
      </div>
      <Card title="Recent subscription activity">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {data.recent.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    color: "#9C9890",
                    padding: "20px",
                  }}
                >
                  No subscription activity yet.
                </td>
              </tr>
            ) : (
              data.recent.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>
                    {r.user}{" "}
                    <span style={{ color: "#9C9890", fontWeight: 400 }}>
                      ({r.email})
                    </span>
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{r.plan}</td>
                  <td>
                    <Badge tone={r.status === "active" ? "good" : "neutral"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td style={{ color: "#9C9890" }}>
                    {r.updated_at
                      ? new Date(r.updated_at).toLocaleDateString()
                      : ""}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
      <style>{`@media (max-width: 780px) { #sub-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

/* ================= PAYMENTS ================= */
function PaymentsPanel() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toneFor = {
    successful: "good",
    pending: "warn",
    failed: "bad",
    refunded: "neutral",
  };

  useEffect(() => {
    adminService
      .listPayments()
      .then((res) => setPayments(res.payments))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        Payments
      </h1>
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>User</th>
                <th>Amount</th>
                <th>Gateway</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No payments recorded yet — this will populate once a payment
                    provider is connected.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td
                      style={{
                        color: "#6B7280",
                        fontFamily: "monospace",
                        fontSize: "11.5px",
                      }}
                    >
                      {p.transaction_reference || p.id.slice(0, 8)}
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.user}</td>
                    <td>
                      ${p.amount.toFixed(2)} {p.currency}
                    </td>
                    <td>{p.provider || "—"}</td>
                    <td>
                      <Badge tone={toneFor[p.status] || "neutral"}>
                        {p.status}
                      </Badge>
                    </td>
                    <td style={{ color: "#9C9890" }}>
                      {p.created_at
                        ? new Date(p.created_at).toLocaleDateString()
                        : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "11.5px",
          color: "#9C9890",
          marginTop: "10px",
        }}
      >
        Raw card details are never stored — gateways return only transaction
        references and status.
      </p>
    </div>
  );
}

/* ================= SUPPORT ================= */
function SupportPanel() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const toneFor = {
    open: "bad",
    in_progress: "info",
    waiting: "warn",
    resolved: "good",
    closed: "neutral",
  };

  const load = useCallback(async () => {
    setLoading(true);
    const filter = statusFilter === "all" ? undefined : statusFilter;
    setTickets(await adminService.listTickets(filter));
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (t, status) => {
    await adminService.updateTicket(t.id, { status });
    await load();
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          Support
        </h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "12.5px",
            padding: "7px 10px",
            border: "1px solid #E2DFD6",
            borderRadius: "6px",
          }}
        >
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting">Waiting</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Updated</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No tickets match this filter.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id} className="hover-row">
                    <td style={{ fontWeight: 600 }}>{t.subject}</td>
                    <td>
                      <Badge tone={toneFor[t.status]}>
                        {t.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td
                      style={{ color: "#6B7280", textTransform: "capitalize" }}
                    >
                      {t.priority}
                    </td>
                    <td style={{ color: "#9C9890" }}>
                      {t.updated_at
                        ? new Date(t.updated_at).toLocaleString()
                        : ""}
                    </td>
                    <td>
                      {t.status !== "resolved" && (
                        <Button
                          variant="ghost"
                          icon={CheckCircle2}
                          onClick={() => updateStatus(t, "resolved")}
                        >
                          Resolve
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ================= NOTIFICATIONS (admin) ================= */
function AdminNotificationsPanel() {
  const [composing, setComposing] = useState(false);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "info",
    audience: "all",
  });
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminService
      .listAnnouncements()
      .then(setSent)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const publish = async () => {
    if (!form.title.trim() || !form.message.trim()) return;
    setSending(true);
    await adminService.createAnnouncement(form);
    setForm({ title: "", message: "", type: "info", audience: "all" });
    setComposing(false);
    setSending(false);
    await load();
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          Notifications
        </h1>
        <Button variant="primary" onClick={() => setComposing(!composing)}>
          {composing ? "Cancel" : "New announcement"}
        </Button>
      </div>
      {composing && (
        <Card style={{ marginBottom: "18px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "14px",
              marginBottom: "14px",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#6B7280",
                  marginBottom: "6px",
                }}
              >
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value }))
                }
                style={{
                  width: "100%",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  padding: "8px 10px",
                  border: "1px solid #E2DFD6",
                  borderRadius: "6px",
                }}
              >
                <option value="info">Information</option>
                <option value="warning">Warning</option>
                <option value="update">Update</option>
                <option value="promotion">Promotion</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#6B7280",
                  marginBottom: "6px",
                }}
              >
                Target users
              </label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm((f) => ({ ...f, audience: e.target.value }))
                }
                style={{
                  width: "100%",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  padding: "8px 10px",
                  border: "1px solid #E2DFD6",
                  borderRadius: "6px",
                }}
              >
                <option value="all">All users</option>
                <option value="free">Free users</option>
                <option value="pro">Pro users</option>
                <option value="premium">Premium users</option>
              </select>
            </div>
          </div>
          <label
            style={{
              display: "block",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              color: "#6B7280",
              marginBottom: "6px",
            }}
          >
            Title
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              padding: "9px 12px",
              border: "1px solid #E2DFD6",
              borderRadius: "6px",
              marginBottom: "14px",
            }}
            placeholder="Announcement title"
          />
          <label
            style={{
              display: "block",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              color: "#6B7280",
              marginBottom: "6px",
            }}
          >
            Message
          </label>
          <textarea
            value={form.message}
            onChange={(e) =>
              setForm((f) => ({ ...f, message: e.target.value }))
            }
            style={{
              width: "100%",
              minHeight: "90px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              padding: "9px 12px",
              border: "1px solid #E2DFD6",
              borderRadius: "6px",
              marginBottom: "16px",
              resize: "vertical",
            }}
            placeholder="Announcement message"
          />
          <Button variant="primary" onClick={publish}>
            {sending ? "Publishing…" : "Publish announcement"}
          </Button>
        </Card>
      )}
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Audience</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : sent.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No announcements sent yet.
                  </td>
                </tr>
              ) : (
                sent.map((n) => (
                  <tr key={n.id}>
                    <td style={{ fontWeight: 600 }}>{n.title}</td>
                    <td>
                      <Badge
                        tone={
                          n.type === "warning"
                            ? "warn"
                            : n.type === "promotion"
                              ? "info"
                              : "neutral"
                        }
                      >
                        {n.type}
                      </Badge>
                    </td>
                    <td
                      style={{ color: "#6B7280", textTransform: "capitalize" }}
                    >
                      {n.audience}
                    </td>
                    <td style={{ color: "#9C9890" }}>
                      {new Date(n.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ================= ADMINS ================= */
function AdminsPanel() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [promoteEmail, setPromoteEmail] = useState("");
  const [promoting, setPromoting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminService.listUsers({ page_size: 100 });
    setAdmins(res.users.filter((u) => u.role === "admin"));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const demote = async (id) => {
    if (!window.confirm("Remove admin access for this user?")) return;
    await adminService.setUserRole(id, "user");
    await load();
  };

  const promote = async () => {
    setError("");
    setPromoting(true);
    try {
      const res = await adminService.listUsers({
        q: promoteEmail,
        page_size: 5,
      });
      const match = res.users.find(
        (u) => u.email.toLowerCase() === promoteEmail.trim().toLowerCase(),
      );
      if (!match) {
        setError("No user found with that exact email.");
      } else {
        await adminService.setUserRole(match.id, "admin");
        setPromoteEmail("");
        await load();
      }
    } finally {
      setPromoting(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          Admin accounts
        </h1>
        <div style={{ display: "flex", gap: "6px" }}>
          <input
            value={promoteEmail}
            onChange={(e) => setPromoteEmail(e.target.value)}
            placeholder="Grant admin by email"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "12.5px",
              padding: "7px 10px",
              border: "1px solid #E2DFD6",
              borderRadius: "6px",
              width: "200px",
            }}
          />
          <Button variant="primary" onClick={promote}>
            {promoting ? "…" : "Grant"}
          </Button>
        </div>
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
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No admin accounts found.
                  </td>
                </tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 600 }}>
                      {a.first_name} {a.last_name}
                    </td>
                    <td style={{ color: "#6B7280" }}>{a.email}</td>
                    <td style={{ color: "#9C9890" }}>
                      {a.created_at
                        ? new Date(a.created_at).toLocaleDateString()
                        : ""}
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        icon={Trash2}
                        onClick={() => demote(a.id)}
                      >
                        Remove admin
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ================= ACTIVITY LOGS ================= */
function LogsPanel() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .activity({ page_size: 100 })
      .then((res) => setLogs(res.logs))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        Activity Logs
      </h1>
      <Card style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Description</th>
                <th>IP</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    Loading…
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      color: "#9C9890",
                      padding: "24px",
                    }}
                  >
                    No activity recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((l, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{l.user}</td>
                    <td style={{ textTransform: "capitalize" }}>
                      {l.action.replace(/_/g, " ")}
                    </td>
                    <td style={{ color: "#6B7280" }}>{l.description || "—"}</td>
                    <td
                      style={{
                        color: "#9C9890",
                        fontFamily: "monospace",
                        fontSize: "11.5px",
                      }}
                    >
                      {l.ip_address || "—"}
                    </td>
                    <td style={{ color: "#9C9890" }}>
                      {l.created_at
                        ? new Date(l.created_at).toLocaleString()
                        : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ================= SETTINGS (admin) ================= */
function AdminSettingsPanel() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    const data = await plansService.list();
    setPlans(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updatePlanField = (planName, field, value) => {
    setPlans((ps) =>
      ps.map((p) => (p.plan === planName ? { ...p, [field]: value } : p)),
    );
  };

  const savePlan = async (plan) => {
    setSaveState((s) => ({ ...s, [plan.plan]: "saving" }));
    await api.put(`/api/admin/plans/${plan.plan}`, {
      monthly_price: Number(plan.monthly_price),
      yearly_price: Number(plan.yearly_price),
      resume_limit:
        plan.resume_limit === "" || plan.resume_limit === null
          ? null
          : Number(plan.resume_limit),
      ai_generation_limit:
        plan.ai_generation_limit === "" || plan.ai_generation_limit === null
          ? null
          : Number(plan.ai_generation_limit),
      features: plan.features,
    });
    setSaveState((s) => ({ ...s, [plan.plan]: "saved" }));
    setTimeout(() => setSaveState((s) => ({ ...s, [plan.plan]: "" })), 1500);
  };

  if (loading)
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", color: "#9C9890" }}>
        Loading…
      </div>
    );

  return (
    <div>
      <h1
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "22px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        System settings
      </h1>
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "12.5px",
          color: "#9C9890",
          marginBottom: "18px",
          maxWidth: "500px",
        }}
      >
        Pricing and limits are centralized here — the public pricing page and
        billing views read from this configuration, not hardcoded values.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
        }}
      >
        {plans.map((plan) => (
          <Card
            key={plan.plan}
            title={plan.plan.charAt(0).toUpperCase() + plan.plan.slice(1)}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#6B7280",
                    marginBottom: "6px",
                  }}
                >
                  Monthly USD
                </label>
                <input
                  value={plan.monthly_price}
                  onChange={(e) =>
                    updatePlanField(plan.plan, "monthly_price", e.target.value)
                  }
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    padding: "8px 10px",
                    border: "1px solid #E2DFD6",
                    borderRadius: "6px",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#6B7280",
                    marginBottom: "6px",
                  }}
                >
                  Yearly USD
                </label>
                <input
                  value={plan.yearly_price}
                  onChange={(e) =>
                    updatePlanField(plan.plan, "yearly_price", e.target.value)
                  }
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    padding: "8px 10px",
                    border: "1px solid #E2DFD6",
                    borderRadius: "6px",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#6B7280",
                    marginBottom: "6px",
                  }}
                >
                  Resume limit
                </label>
                <input
                  value={plan.resume_limit ?? ""}
                  placeholder="unlimited"
                  onChange={(e) =>
                    updatePlanField(plan.plan, "resume_limit", e.target.value)
                  }
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    padding: "8px 10px",
                    border: "1px solid #E2DFD6",
                    borderRadius: "6px",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#6B7280",
                    marginBottom: "6px",
                  }}
                >
                  AI gens / month
                </label>
                <input
                  value={plan.ai_generation_limit ?? ""}
                  placeholder="unlimited"
                  onChange={(e) =>
                    updatePlanField(
                      plan.plan,
                      "ai_generation_limit",
                      e.target.value,
                    )
                  }
                  style={{
                    width: "100%",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13.5px",
                    padding: "8px 10px",
                    border: "1px solid #E2DFD6",
                    borderRadius: "6px",
                  }}
                />
              </div>
            </div>
            <Button variant="primary" onClick={() => savePlan(plan)}>
              {saveState[plan.plan] === "saving"
                ? "Saving…"
                : saveState[plan.plan] === "saved"
                  ? "Saved ✓"
                  : "Save"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ================= ROOT ================= */
export default function AdminDashboard() {
  const location = useLocation();
  const section = location.pathname.split("/")[2];
  const [active, setActive] = useState(
    NAV.some((n) => n.key === section) ? section : "dashboard",
  );
  useEffect(
    () => setActive(NAV.some((n) => n.key === section) ? section : "dashboard"),
    [section],
  );
  return (
    <AdminShell active={active} setActive={setActive}>
      {active === "dashboard" && <OverviewPanel />}
      {active === "users" && <UsersPanel />}
      {active === "resumes" && <ResumesPanel />}
      {active === "templates" && <AdminTemplatesPanel />}
      {active === "ai" && <AIUsagePanel />}
      {active === "subscriptions" && <SubscriptionsPanel />}
      {active === "payments" && <PaymentsPanel />}
      {active === "support" && <SupportPanel />}
      {active === "notifications" && <AdminNotificationsPanel />}
      {active === "admins" && <AdminsPanel />}
      {active === "logs" && <LogsPanel />}
      {active === "settings" && <AdminSettingsPanel />}
    </AdminShell>
  );
}
