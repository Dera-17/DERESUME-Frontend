import React, { useState, useEffect } from "react";
import { Sparkles, AlertCircle, Wand2, ListChecks, FileSearch2, Mail } from "lucide-react";
import { aiService } from "../services/misc";
import { ApiError } from "../services/api";

const S = {
  card: { background: "#fff", border: "1px solid #E4E2DC", borderRadius: "8px", padding: "18px" },
  input: { width: "100%", fontSize: "13.5px", padding: "9px 12px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", marginBottom: "12px", fontFamily: "inherit" },
  textarea: { width: "100%", fontSize: "13.5px", padding: "9px 12px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", marginBottom: "12px", fontFamily: "inherit", minHeight: "80px", resize: "vertical" },
  btn: { display: "inline-flex", alignItems: "center", gap: "7px", background: "#2B3A67", color: "#fff", border: "none", borderRadius: "6px", padding: "9px 15px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" },
  result: { background: "#FAFAF8", border: "1px solid #E4E2DC", borderRadius: "6px", padding: "12px 14px", fontSize: "13px", lineHeight: 1.6, marginTop: "12px", whiteSpace: "pre-wrap" },
};

function ToolCard({ icon: Icon, title, description, children, result, error, loading, onRun, runLabel }) {
  return (
    <div style={S.card}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
        <Icon size={16} color="#2B3A67" />
        <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: "15px", fontWeight: 600 }}>{title}</h3>
      </div>
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "12.5px", color: "#9C9890", marginBottom: "14px" }}>{description}</p>
      {children}
      <button style={S.btn} onClick={onRun} disabled={loading}>
        <Wand2 size={13} /> {loading ? "Generating…" : runLabel}
      </button>
      {error && <div style={{ ...S.result, background: "#FBEEEC", color: "#B54A3F", border: "1px solid #F0D5D0" }}>{error}</div>}
      {result && !error && <div style={S.result}>{result}</div>}
    </div>
  );
}

export default function AIToolsPanel() {
  const [status, setStatus] = useState(null);

  useEffect(() => { aiService.status().then(setStatus); }, []);

  const [summaryForm, setSummaryForm] = useState({ job_title: "", years_experience: "", key_skills: "" });
  const [summaryResult, setSummaryResult] = useState(""); const [summaryError, setSummaryError] = useState(""); const [summaryLoading, setSummaryLoading] = useState(false);

  const [bulletText, setBulletText] = useState("");
  const [bulletResult, setBulletResult] = useState(""); const [bulletError, setBulletError] = useState(""); const [bulletLoading, setBulletLoading] = useState(false);

  const [skillsJobTitle, setSkillsJobTitle] = useState("");
  const [skillsResult, setSkillsResult] = useState(""); const [skillsError, setSkillsError] = useState(""); const [skillsLoading, setSkillsLoading] = useState(false);

  const [matchForm, setMatchForm] = useState({ resume_summary: "", job_description: "" });
  const [matchResult, setMatchResult] = useState(""); const [matchError, setMatchError] = useState(""); const [matchLoading, setMatchLoading] = useState(false);

  const runTool = async (fn, args, setResult, setError, setLoading) => {
    setError(""); setResult(""); setLoading(true);
    try {
      const res = await fn(...args);
      setResult(res.result);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontFamily: "'Source Serif 4', serif", fontSize: "24px", fontWeight: 600, marginBottom: "4px" }}>AI Tools</h1>
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13.5px", color: "#9C9890", marginBottom: "20px" }}>
        Generate and refine resume content.
      </p>

      {status && !status.configured && (
        <div style={{ display: "flex", gap: "10px", background: "#FBF3E6", border: "1px solid #EAD9B5", borderRadius: "8px", padding: "14px 16px", marginBottom: "22px", alignItems: "flex-start" }}>
          <AlertCircle size={16} color="#B5822A" style={{ flexShrink: 0, marginTop: "1px" }} />
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12.5px", color: "#8A6420", lineHeight: 1.5 }}>
            No AI provider is configured for this deployment yet. These tools will return a clear error until <code>AI_PROVIDER</code> and <code>AI_API_KEY</code> are set in the backend's <code>.env</code>.
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
        <ToolCard
          icon={Sparkles} title="Professional Summary Generator"
          description="Generate a 2-3 sentence summary from your role and skills."
          result={summaryResult} error={summaryError} loading={summaryLoading} runLabel="Generate summary"
          onRun={() => runTool(aiService.generateSummary, [summaryForm], setSummaryResult, setSummaryError, setSummaryLoading)}
        >
          <input style={S.input} placeholder="Job title" value={summaryForm.job_title} onChange={(e) => setSummaryForm((f) => ({ ...f, job_title: e.target.value }))} />
          <input style={S.input} placeholder="Years of experience" value={summaryForm.years_experience} onChange={(e) => setSummaryForm((f) => ({ ...f, years_experience: e.target.value }))} />
          <input style={S.input} placeholder="Key skills (comma separated)" value={summaryForm.key_skills} onChange={(e) => setSummaryForm((f) => ({ ...f, key_skills: e.target.value }))} />
        </ToolCard>

        <ToolCard
          icon={Wand2} title="Bullet Point Improver"
          description="Rewrite an experience bullet to be more achievement-focused."
          result={bulletResult} error={bulletError} loading={bulletLoading} runLabel="Improve bullet"
          onRun={() => runTool(aiService.improveBullet, [bulletText], setBulletResult, setBulletError, setBulletLoading)}
        >
          <textarea style={S.textarea} placeholder="Paste a bullet point…" value={bulletText} onChange={(e) => setBulletText(e.target.value)} />
        </ToolCard>

        <ToolCard
          icon={ListChecks} title="Skills Suggestions"
          description="Get in-demand skills for a target role."
          result={skillsResult} error={skillsError} loading={skillsLoading} runLabel="Suggest skills"
          onRun={() => runTool(aiService.suggestSkills, [skillsJobTitle], setSkillsResult, setSkillsError, setSkillsLoading)}
        >
          <input style={S.input} placeholder="Target job title" value={skillsJobTitle} onChange={(e) => setSkillsJobTitle(e.target.value)} />
        </ToolCard>

        <ToolCard
          icon={FileSearch2} title="Job Description Matcher"
          description="Score your resume summary against a job description."
          result={matchResult} error={matchError} loading={matchLoading} runLabel="Match job"
          onRun={() => runTool(aiService.matchJob, [matchForm], setMatchResult, setMatchError, setMatchLoading)}
        >
          <textarea style={S.textarea} placeholder="Your resume summary…" value={matchForm.resume_summary} onChange={(e) => setMatchForm((f) => ({ ...f, resume_summary: e.target.value }))} />
          <textarea style={S.textarea} placeholder="Job description…" value={matchForm.job_description} onChange={(e) => setMatchForm((f) => ({ ...f, job_description: e.target.value }))} />
        </ToolCard>
      </div>
    </div>
  );
}
