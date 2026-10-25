import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  FileSearch,
  Save,
  ChevronDown,
  LayoutTemplate,
  Sparkles,
  Trash2,
} from "lucide-react";
import { resumesService, resumeSections } from "../../services/resumes";
import { templatesService } from "../../services/misc";
import RepeatingSection from "../../components/RepeatingSection";
import ResumePreview from "../../components/ResumePreview";
import { aiService } from "../../services/misc";

const S = {
  page: {
    minHeight: "100vh",
    background: "#F4F2EC",
    color: "#1A1D23",
    fontFamily: "'Inter', sans-serif",
  },
  topbar: {
    height: "56px",
    background: "#fff",
    borderBottom: "1px solid #E4E2DC",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px",
    position: "sticky",
    top: 0,
    zIndex: 30,
  },
  main: { maxWidth: "760px", margin: "0 auto", padding: "32px 20px 100px" },
  tabBar: {
    display: "flex",
    gap: "4px",
    borderBottom: "1px solid #E4E2DC",
    marginBottom: "28px",
    overflowX: "auto",
  },
  tab: (active) => ({
    padding: "10px 14px",
    background: "none",
    border: "none",
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontSize: "13px",
    fontWeight: 600,
    color: active ? "#2B3A67" : "#9C9890",
    borderBottom: active ? "2px solid #2B3A67" : "2px solid transparent",
    marginBottom: "-1px",
  }),
  label: {
    display: "block",
    fontSize: "12px",
    fontWeight: 600,
    color: "#6B7280",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    fontSize: "13.5px",
    padding: "10px 12px",
    border: "1px solid #E4E2DC",
    borderRadius: "6px",
    outline: "none",
    marginBottom: "16px",
    fontFamily: "inherit",
  },
  textarea: {
    width: "100%",
    fontSize: "13.5px",
    padding: "10px 12px",
    border: "1px solid #E4E2DC",
    borderRadius: "6px",
    outline: "none",
    marginBottom: "16px",
    fontFamily: "inherit",
    minHeight: "110px",
    resize: "vertical",
  },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    fontSize: "13px",
    fontWeight: 600,
    padding: "9px 15px",
    borderRadius: "6px",
    cursor: "pointer",
    border: "1px solid #E4E2DC",
    background: "#fff",
  },
  btnPrimary: { background: "#2B3A67", color: "#fff", border: "none" },
};

const TABS = [
  ["basics", "Basics"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["certifications", "Certifications"],
  ["languages", "Languages"],
  ["awards", "Awards"],
  ["references", "References"],
  ["review", "Review"],
  ["preview", "Preview"],
];

export default function ResumeBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("basics");
  const [saveState, setSaveState] = useState(""); // "" | "saving" | "saved"
  const [ats, setAts] = useState(null);
  const [error, setError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const saveTimer = useRef(null);

  const load = useCallback(async () => {
    const data = await resumesService.get(id);
    setResume(data);
    return data;
  }, [id]);

  useEffect(() => {
    let mounted = true;

    const loadBuilder = async () => {
      setLoading(true);
      setError("");

      try {
        // Load the resume first — this is required for the page
        const resumeData = await resumesService.get(id);

        if (!mounted) return;

        setResume(resumeData);
        setLoading(false);

        // Load templates separately so they don't block the builder
        try {
          const templateData = await templatesService.list();

          if (mounted) {
            setTemplates(templateData || []);
          }
        } catch (templateError) {
          console.error("Template loading failed:", templateError);

          if (mounted) {
            setTemplates([]);
          }
        }
      } catch (err) {
        console.error("Resume loading failed:", err);

        if (mounted) {
          setError(err?.message || "Unable to load this resume.");
          setLoading(false);
        }
      }
    };

    loadBuilder();

    return () => {
      mounted = false;
      clearTimeout(saveTimer.current);
    };
  }, [id]);

  const saveBasics = useCallback(
    (patch) => {
      setResume((r) => ({ ...r, ...patch }));
      setSaveState("saving");
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          setError("");
          const updated = await resumesService.update(id, patch);
          setResume((r) => ({ ...r, ...updated }));
          setSaveState("saved");
          setTimeout(() => setSaveState(""), 1500);
        } catch (err) {
          setSaveState("");
          setError(err?.message || "Could not save your changes.");
        }
      }, 700);
    },
    [id],
  );

  const runSectionAction = async (action) => {
    try {
      setError("");
      await action();
      await load();
    } catch (err) {
      setError(err?.message || "Could not save that section.");
    }
  };

  const selectedTemplate =
    templates.find((t) => t.id === resume.template_id) || templates[0];
  const generateSummary = async () => {
    try {
      setError("");
      setAiLoading(true);
      const result = await aiService.generateSummary({
        job_title: resume.professional_title || "",
        years_experience: "",
        key_skills: (resume.skills || [])
          .map((s) => s.name)
          .filter(Boolean)
          .join(", "),
      });
      if (result?.result) saveBasics({ summary: result.result });
    } catch (e) {
      setError(e?.message || "Could not generate a summary.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resume? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setError("");

      await resumesService.remove(id);

      navigate("/dashboard/resumes");
    } catch (err) {
      console.error("Resume deletion failed:", err);
      setError(err?.message || "Could not delete this resume.");
    }
  };

  const handleDownload = async () => {
    try {
      setError("");
      await resumesService.downloadPdf(id, `${resume.title || "resume"}.pdf`);
    } catch (err) {
      setError(err?.message || "Could not generate the PDF.");
    }
  };

  const runAtsCheck = async () => {
    try {
      setError("");
      const result = await resumesService.atsCheck(id);
      setAts(result);
    } catch (err) {
      setError(err?.message || "Could not run the ATS check.");
    }
  };

  if (loading) {
    return (
      <div
        style={{
          ...S.page,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading…
      </div>
    );
  }

  if (!resume) {
    return (
      <div
        style={{
          ...S.page,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "14px",
          padding: "24px",
        }}
      >
        <div
          style={{ fontFamily: "'Source Serif 4', serif", fontSize: "20px" }}
        >
          Resume unavailable
        </div>
        <div style={{ fontSize: "13px", color: "#6B7280" }}>
          {error || "We couldn't find this resume."}
        </div>
        <button
          style={{ ...S.btn, ...S.btnPrimary }}
          onClick={() => navigate("/dashboard/resumes")}
        >
          Back to resumes
        </button>
      </div>
    );
  }

  return (
    <div style={S.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        input:focus, textarea:focus { border-color: #2B3A67 !important; box-shadow: 0 0 0 3px rgba(43,58,103,0.1); }`}</style>

      <div style={S.topbar}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            minWidth: 0,
          }}
        >
          <Link to="/dashboard" style={{ color: "#6B7280", display: "flex" }}>
            <ArrowLeft size={18} />
          </Link>
          <input
            value={resume.title}
            onChange={(e) => saveBasics({ title: e.target.value })}
            style={{
              border: "none",
              outline: "none",
              fontFamily: "'Source Serif 4', serif",
              fontSize: "15px",
              fontWeight: 600,
              background: "transparent",
              minWidth: 0,
            }}
          />
          <span style={{ fontSize: "12px", color: "#9C9890", flexShrink: 0 }}>
            {saveState === "saving"
              ? "Saving…"
              : saveState === "saved"
                ? "Saved ✓"
                : `${resume.completion_percentage}% complete`}
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button style={S.btn} onClick={() => setTab("preview")}>
            <LayoutTemplate size={14} />
            Preview
          </button>

          <button style={S.btn} onClick={runAtsCheck}>
            <FileSearch size={14} />
            ATS check
          </button>

          <button
            style={{
              ...S.btn,
              color: "#B54A3F",
              borderColor: "#E8C9C5",
            }}
            onClick={handleDelete}
          >
            <Trash2 size={14} />
            Delete
          </button>

          <button
            style={{ ...S.btn, ...S.btnPrimary }}
            onClick={handleDownload}
          >
            <Download size={14} />
            Download PDF
          </button>
        </div>
      </div>

      <div style={S.main}>
        {error && (
          <div
            role="alert"
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              padding: "11px 13px",
              marginBottom: "18px",
              background: "#FBEEEC",
              border: "1px solid #EFD3CE",
              borderRadius: "7px",
              color: "#8E3D35",
              fontSize: "12.5px",
            }}
          >
            <span>{error}</span>
            <button
              onClick={() => {
                setError("");
                load().catch((err) =>
                  setError(err?.message || "Unable to reload the resume."),
                );
              }}
              style={{
                border: 0,
                background: "transparent",
                color: "#8E3D35",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        )}
        <div style={S.tabBar}>
          {TABS.map(([key, label]) => (
            <button
              key={key}
              style={S.tab(tab === key)}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "basics" && (
          <BasicsTab
            resume={resume}
            templates={templates}
            onChange={saveBasics}
            onGenerateSummary={generateSummary}
            aiLoading={aiLoading}
          />
        )}

        {tab === "experience" && (
          <RepeatingSection
            title="Work Experience"
            items={resume.experience}
            emptyLabel="Add your work history, most recent first."
            fields={[
              { key: "job_title", label: "Job title", required: true },
              { key: "company", label: "Company", required: true },
              { key: "location", label: "Location" },
              {
                key: "start_date",
                label: "Start date (e.g. 2022)",
                placeholder: "2022",
              },
              {
                key: "end_date",
                label: "End date (leave blank if current)",
                placeholder: "2024",
              },
              {
                key: "current_job",
                label: "I currently work here",
                type: "checkbox",
              },
              {
                key: "description",
                label: "Description",
                type: "textarea",
                placeholder: "What did you do? What did you achieve?",
              },
            ]}
            renderSummary={(e) => (
              <>
                <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  {e.job_title} — {e.company}
                </div>
                <div style={{ fontSize: "12px", color: "#9C9890" }}>
                  {e.start_date} – {e.current_job ? "Present" : e.end_date}
                </div>
                {e.description && (
                  <div
                    style={{
                      fontSize: "12.5px",
                      color: "#4A4740",
                      marginTop: "4px",
                    }}
                  >
                    {e.description}
                  </div>
                )}
              </>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.experience.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.experience.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() =>
                resumeSections.experience.remove(id, itemId),
              )
            }
          />
        )}

        {tab === "education" && (
          <RepeatingSection
            title="Education"
            items={resume.education}
            emptyLabel="Add your degrees or certifications in progress."
            fields={[
              { key: "institution", label: "Institution", required: true },
              { key: "degree", label: "Degree / Certification" },
              { key: "field_of_study", label: "Field of study" },
              { key: "location", label: "Location" },
              { key: "start_date", label: "Start date", placeholder: "2018" },
              {
                key: "end_date",
                label: "End date / Expected End Date",
                placeholder: "2022",
              },
              { key: "description", label: "Description", type: "textarea" },
            ]}
            renderSummary={(e) => (
              <>
                <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  {e.institution}
                </div>
                <div style={{ fontSize: "12px", color: "#9C9890" }}>
                  {[e.degree, e.field_of_study].filter(Boolean).join(", ")} ·{" "}
                  {e.start_date}–{e.end_date}
                </div>
              </>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.education.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.education.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() =>
                resumeSections.education.remove(id, itemId),
              )
            }
          />
        )}

        {tab === "skills" && (
          <RepeatingSection
            title="Skills"
            items={resume.skills}
            emptyLabel="List the skills relevant to the roles you're targeting."
            fields={[
              {
                key: "name",
                label: "Skill",
                required: true,
                placeholder: "e.g. Python",
              },
              {
                key: "level",
                label: "Level",
                placeholder: "beginner / intermediate / advanced / expert",
              },
            ]}
            renderSummary={(e) => (
              <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                {e.name}
                {e.level && (
                  <span style={{ color: "#9C9890", fontWeight: 400 }}>
                    {" "}
                    · {e.level}
                  </span>
                )}
              </div>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.skills.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.skills.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() => resumeSections.skills.remove(id, itemId))
            }
          />
        )}

        {tab === "projects" && (
          <RepeatingSection
            title="Projects"
            items={resume.projects}
            emptyLabel="Showcase relevant personal or professional projects."
            fields={[
              { key: "name", label: "Project name", required: true },
              { key: "url", label: "URL" },
              { key: "start_date", label: "Start date" },
              { key: "end_date", label: "End date / Expected End Date" },
              { key: "description", label: "Description", type: "textarea" },
            ]}
            renderSummary={(e) => (
              <>
                <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  {e.name}
                </div>
                {e.description && (
                  <div
                    style={{
                      fontSize: "12.5px",
                      color: "#4A4740",
                      marginTop: "4px",
                    }}
                  >
                    {e.description}
                  </div>
                )}
              </>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.projects.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.projects.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() => resumeSections.projects.remove(id, itemId))
            }
          />
        )}

        {tab === "certifications" && (
          <RepeatingSection
            title="Certifications"
            items={resume.certifications}
            emptyLabel="Add licenses or certifications."
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "issuer", label: "Issuing organization" },
              { key: "issue_date", label: "Issue date" },
              { key: "expiry_date", label: "Expiry date" },
              { key: "credential_url", label: "Credential URL" },
            ]}
            renderSummary={(e) => (
              <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                {e.name}
                {e.issuer && (
                  <span style={{ color: "#9C9890", fontWeight: 400 }}>
                    {" "}
                    · {e.issuer}
                  </span>
                )}
              </div>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.certifications.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.certifications.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() =>
                resumeSections.certifications.remove(id, itemId),
              )
            }
          />
        )}

        {tab === "languages" && (
          <RepeatingSection
            title="Languages"
            items={resume.languages}
            emptyLabel="Add languages you speak."
            fields={[
              { key: "language", label: "Language", required: true },
              {
                key: "proficiency",
                label: "Proficiency",
                placeholder: "native / fluent / conversational",
              },
            ]}
            renderSummary={(e) => (
              <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                {e.language}
                {e.proficiency && (
                  <span style={{ color: "#9C9890", fontWeight: 400 }}>
                    {" "}
                    · {e.proficiency}
                  </span>
                )}
              </div>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.languages.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.languages.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() =>
                resumeSections.languages.remove(id, itemId),
              )
            }
          />
        )}

        {tab === "awards" && (
          <RepeatingSection
            title="Awards"
            items={resume.awards}
            emptyLabel="Add honors and awards."
            fields={[
              { key: "title", label: "Title", required: true },
              { key: "issuer", label: "Issuer" },
              { key: "date", label: "Date" },
              { key: "description", label: "Description", type: "textarea" },
            ]}
            renderSummary={(e) => (
              <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                {e.title}
                {e.issuer && (
                  <span style={{ color: "#9C9890", fontWeight: 400 }}>
                    {" "}
                    · {e.issuer}
                  </span>
                )}
              </div>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.awards.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.awards.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() => resumeSections.awards.remove(id, itemId))
            }
          />
        )}

        {tab === "references" && (
          <RepeatingSection
            title="References"
            items={resume.references}
            emptyLabel="Add professional references."
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "position", label: "Position" },
              { key: "company", label: "Company" },
              { key: "email", label: "Email" },
              { key: "phone", label: "Phone" },
            ]}
            renderSummary={(e) => (
              <>
                <div style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  {e.name}
                </div>
                <div style={{ fontSize: "12px", color: "#9C9890" }}>
                  {[e.position, e.company].filter(Boolean).join(" at ")}
                </div>
              </>
            )}
            onAdd={async (v) =>
              runSectionAction(() => resumeSections.references.add(id, v))
            }
            onUpdate={async (itemId, v) =>
              runSectionAction(() =>
                resumeSections.references.update(id, itemId, v),
              )
            }
            onDelete={async (itemId) =>
              runSectionAction(() =>
                resumeSections.references.remove(id, itemId),
              )
            }
          />
        )}

        {tab === "review" && (
          <ReviewTab
            resume={resume}
            ats={ats}
            onRunAts={runAtsCheck}
            onDownload={handleDownload}
          />
        )}
        {tab === "preview" && (
          <PreviewTab
            resume={resume}
            template={selectedTemplate}
            onDownload={handleDownload}
          />
        )}
      </div>
    </div>
  );
}

function BasicsTab({
  resume,
  templates,
  onChange,
  onGenerateSummary,
  aiLoading,
}) {
  const set = (field) => (e) => onChange({ [field]: e.target.value });
  return (
    <div>
      <h3
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "16px",
          fontWeight: 600,
          marginBottom: "16px",
        }}
      >
        Personal Information
      </h3>
      <div style={S.row2}>
        <div>
          <label style={S.label}>Full name</label>
          <input
            style={S.input}
            value={resume.full_name || ""}
            onChange={set("full_name")}
          />
        </div>
        <div>
          <label style={S.label}>Professional title</label>
          <input
            style={S.input}
            value={resume.professional_title || ""}
            onChange={set("professional_title")}
            placeholder="e.g. Senior Product Manager"
          />
        </div>
      </div>
      <div style={S.row2}>
        <div>
          <label style={S.label}>Email</label>
          <input
            style={S.input}
            value={resume.email || ""}
            onChange={set("email")}
          />
        </div>
        <div>
          <label style={S.label}>Phone</label>
          <input
            style={S.input}
            value={resume.phone || ""}
            onChange={set("phone")}
          />
        </div>
      </div>
      <div style={S.row2}>
        <div>
          <label style={S.label}>Location</label>
          <input
            style={S.input}
            value={resume.location || ""}
            onChange={set("location")}
          />
        </div>
        <div>
          <label style={S.label}>Website</label>
          <input
            style={S.input}
            value={resume.website || ""}
            onChange={set("website")}
          />
        </div>
      </div>
      <div style={S.row2}>
        <div>
          <label style={S.label}>LinkedIn</label>
          <input
            style={S.input}
            value={resume.linkedin || ""}
            onChange={set("linkedin")}
          />
        </div>
        <div>
          <label style={S.label}>Portfolio</label>
          <input
            style={S.input}
            value={resume.portfolio || ""}
            onChange={set("portfolio")}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <label style={{ ...S.label, marginBottom: 6 }}>
          Professional summary
        </label>
        <button
          type="button"
          style={{ ...S.btn, padding: "6px 10px", marginBottom: 8 }}
          disabled={aiLoading}
          onClick={onGenerateSummary}
        >
          <Sparkles size={13} /> {aiLoading ? "Generating…" : "AI suggest"}
        </button>
      </div>
      <textarea
        style={S.textarea}
        value={resume.summary || ""}
        onChange={set("summary")}
        placeholder="A 2-3 sentence overview of your experience and strengths."
      />

      <h3
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "16px",
          fontWeight: 600,
          marginTop: "8px",
          marginBottom: "12px",
        }}
      >
        Template
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "10px",
        }}
      >
        {templates.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange({ template_id: t.id })}
            style={{
              textAlign: "left",
              padding: "12px 14px",
              borderRadius: "8px",
              cursor: "pointer",
              border:
                resume.template_id === t.id
                  ? "1.5px solid #2B3A67"
                  : "1px solid #E4E2DC",
              background: resume.template_id === t.id ? "#EEF0F7" : "#fff",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              <LayoutTemplate size={13} /> {t.name}
            </div>
            {t.is_premium && (
              <div
                style={{
                  fontSize: "10.5px",
                  color: "#C9A15A",
                  fontWeight: 600,
                  marginTop: "2px",
                }}
              >
                PREMIUM
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function PreviewTab({ resume, template, onDownload }) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: 18,
              margin: 0,
            }}
          >
            Live Preview
          </h3>
          <div style={{ fontSize: 12.5, color: "#9C9890", marginTop: 4 }}>
            {template ? `${template.name} template` : "Default template"}
          </div>
        </div>
        <button style={{ ...S.btn, ...S.btnPrimary }} onClick={onDownload}>
          <Download size={14} /> Download PDF
        </button>
      </div>
      <div
        style={{
          overflowX: "auto",
          padding: "10px 4px 30px",
          background: "#E9E7E0",
          borderRadius: 8,
        }}
      >
        <ResumePreview resume={resume} template={template} />
      </div>
    </div>
  );
}

function ReviewTab({ resume, ats, onRunAts, onDownload }) {
  return (
    <div>
      <div
        style={{
          background: "#fff",
          border: "1px solid #E4E2DC",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <h3
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            Completion
          </h3>
          <span style={{ fontSize: "14px", fontWeight: 700, color: "#2B3A67" }}>
            {resume.completion_percentage}%
          </span>
        </div>
        <div
          style={{
            height: "8px",
            background: "#EDEBE4",
            borderRadius: "4px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${resume.completion_percentage}%`,
              background: "#2B3A67",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #E4E2DC",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
          }}
        >
          <h3
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            ATS Check
          </h3>
          <button style={{ ...S.btn }} onClick={onRunAts}>
            <FileSearch size={14} /> Run check
          </button>
        </div>
        {ats ? (
          <>
            <div
              style={{
                fontSize: "28px",
                fontWeight: 700,
                color:
                  ats.score >= 80
                    ? "#3F7D5C"
                    : ats.score >= 50
                      ? "#B5822A"
                      : "#B54A3F",
                marginBottom: "14px",
              }}
            >
              {ats.score}
              <span style={{ fontSize: "14px", color: "#9C9890" }}>/100</span>
            </div>
            {ats.checks.map((c, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "8px",
                  padding: "6px 0",
                  fontSize: "13px",
                  alignItems: "flex-start",
                }}
              >
                <span
                  style={{
                    color: c.passed ? "#3F7D5C" : "#B54A3F",
                    flexShrink: 0,
                  }}
                >
                  {c.passed ? "✓" : "✗"}
                </span>
                <div>
                  <div>{c.label}</div>
                  {!c.passed && c.tip && (
                    <div style={{ color: "#9C9890", fontSize: "12px" }}>
                      {c.tip}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </>
        ) : (
          <div style={{ fontSize: "13px", color: "#9C9890" }}>
            Run a check to see how well this resume parses for ATS systems.
          </div>
        )}
      </div>

      <button style={{ ...S.btn, ...S.btnPrimary }} onClick={onDownload}>
        <Download size={14} /> Download PDF
      </button>
    </div>
  );
}
