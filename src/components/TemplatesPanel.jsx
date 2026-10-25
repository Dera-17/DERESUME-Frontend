import React, { useEffect, useState } from "react";
import { templatesService } from "../services/misc";

export default function TemplatesPanel({ onUseTemplate, user }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isPremiumUser = Boolean(user?.plan && user.plan !== "free");

  useEffect(() => {
    let mounted = true;

    const loadTemplates = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await templatesService.list();

        if (mounted) {
          // Supports either an array or an API response containing templates
          const templateList = Array.isArray(data)
            ? data
            : data?.templates || data?.data || [];

          setTemplates(templateList);
        }
      } catch (e) {
        if (mounted) {
          setError(e?.message || "Could not load templates.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadTemplates();

    return () => {
      mounted = false;
    };
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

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
        Templates
      </h1>

      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13.5px",
          color: "var(--db-muted)",
          marginBottom: "22px",
        }}
      >
        Choose a starting point — you can change it anytime while editing a
        resume.
      </p>

      {loading ? (
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            color: "var(--db-muted)",
          }}
        >
          Loading…
        </div>
      ) : error ? (
        <div
          style={{
            background: "#FBEEEC",
            border: "1px solid #EFD3CE",
            borderRadius: "8px",
            padding: "14px",
            color: "#8E3D35",
            fontSize: "12.5px",
          }}
        >
          {error}

          <button
            onClick={handleRetry}
            style={{
              border: 0,
              background: "none",
              color: "#8E3D35",
              fontWeight: 700,
              cursor: "pointer",
              marginLeft: "6px",
            }}
          >
            Retry
          </button>
        </div>
      ) : templates.length === 0 ? (
        <div
          style={{
            background: "var(--db-panel)",
            border: "1px dashed var(--db-border)",
            borderRadius: "8px",
            padding: "40px",
            textAlign: "center",
            color: "var(--db-muted)",
            fontSize: "13px",
          }}
        >
          No templates are available yet.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
            gap: "16px",
          }}
        >
          {templates.map((t) => {
            const locked = Boolean(t.is_premium && !isPremiumUser);

            const accent =
              t.is_premium && t.premium_color ? t.premium_color : "#2B3A67";

            const font =
              t.is_premium && t.premium_font ? t.premium_font : "inherit";

            return (
              <div
                key={t.id}
                style={{
                  background: "var(--db-panel)",
                  border: "1px solid var(--db-border)",
                  borderRadius: "8px",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {t.is_premium && (
                  <span
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      zIndex: 2,
                      fontSize: "10px",
                      color: "#fff",
                      background: accent,
                      borderRadius: "999px",
                      padding: "3px 9px",
                      fontWeight: 700,
                      letterSpacing: "0.03em",
                    }}
                  >
                    PREMIUM
                  </span>
                )}

                <div
                  style={{
                    height: "130px",
                    background: "var(--db-panel-alt)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderBottom: "1px solid var(--db-border)",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "72px",
                      height: "96px",
                      background: "#fff",
                      border: "1px solid var(--db-border)",
                      borderRadius: "3px",
                      padding: "7px",
                      fontFamily: font,
                      opacity: locked ? 0.45 : 1,
                    }}
                  >
                    <div
                      style={{
                        height: "5px",
                        width: "60%",
                        background: accent,
                        marginBottom: "6px",
                      }}
                    />

                    <div
                      style={{
                        height: "3px",
                        width: "85%",
                        background: "#D8D5CD",
                        marginBottom: "4px",
                      }}
                    />

                    <div
                      style={{
                        height: "3px",
                        width: "70%",
                        background: "#E4E2DC",
                        marginBottom: "9px",
                      }}
                    />

                    <div
                      style={{
                        height: "3px",
                        width: "90%",
                        background: "#E4E2DC",
                        marginBottom: "4px",
                      }}
                    />

                    <div
                      style={{
                        height: "3px",
                        width: "80%",
                        background: "#E4E2DC",
                      }}
                    />
                  </div>

                  {locked && (
                    <div
                      style={{
                        position: "absolute",
                        color: "var(--db-muted-2)",
                      }}
                    >
                      <i className="bi bi-lock" style={{ fontSize: "20px" }} />
                    </div>
                  )}
                </div>

                <div style={{ padding: "14px" }}>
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
                      }}
                    >
                      {t.name}
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "12px",
                      color: "var(--db-muted)",
                      marginBottom: "12px",
                      minHeight: "32px",
                    }}
                  >
                    {t.description}
                  </div>

                  {locked ? (
                    <button
                      onClick={() =>
                        onUseTemplate?.(null, {
                          requiresUpgrade: true,
                        })
                      }
                      title="Upgrade your plan to use this template"
                      style={{
                        width: "100%",
                        background: "var(--db-panel-alt)",
                        color: "var(--db-muted-2)",
                        border: "1px solid var(--db-border)",
                        borderRadius: "6px",
                        padding: "8px",
                        fontSize: "12.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "'Inter', sans-serif",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      <i className="bi bi-lock" />
                      Upgrade to use
                    </button>
                  ) : (
                    <button
                      onClick={() => onUseTemplate?.(t.id)}
                      style={{
                        width: "100%",
                        background: accent,
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        padding: "8px",
                        fontSize: "12.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "'Inter', sans-serif",
                      }}
                    >
                      Use this template
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
