import React, { useState, useEffect, useCallback } from "react";
import { Mail, Plus, Pencil, Copy, Trash2, Save, ArrowLeft } from "lucide-react";
import { coverLettersService, aiService } from "../services/misc";
import { resumesService } from "../services/resumes";

const S = {
  btnPrimary: { display: "inline-flex", alignItems: "center", gap: "7px", background: "#2B3A67", color: "#fff", border: "none", borderRadius: "6px", padding: "9px 15px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" },
  btnGhost: { display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "1px solid #E4E2DC", borderRadius: "6px", padding: "7px 12px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif", color: "#4A4740" },
  card: { background: "#fff", border: "1px solid #E4E2DC", borderRadius: "8px", padding: "16px 18px" },
  input: { width: "100%", fontSize: "13.5px", padding: "9px 12px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", marginBottom: "14px", fontFamily: "inherit" },
  label: { display: "block", fontSize: "12px", fontWeight: 600, color: "#6B7280", marginBottom: "6px" },
  textarea: { width: "100%", fontSize: "13.5px", padding: "10px 12px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", marginBottom: "14px", fontFamily: "inherit", minHeight: "300px", resize: "vertical", lineHeight: 1.6 },
};

export default function CoverLettersPanel() {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // letter object or "new"

  const load = useCallback(async () => {
    setLoading(true);
    setLetters(await coverLettersService.list());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    if (!window.confirm("Delete this cover letter?")) return;
    await coverLettersService.remove(id);
    await load();
  };

  const duplicate = async (id) => {
    await coverLettersService.duplicate(id);
    await load();
  };

  if (editing) {
    return <CoverLetterEditor letter={editing === "new" ? null : editing} onClose={() => { setEditing(null); load(); }} />;
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "22px" }}>
        <div>
          <h1 style={{ fontFamily: "'Source Serif 4', serif", fontSize: "24px", fontWeight: 600, marginBottom: "4px" }}>Cover Letters</h1>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13.5px", color: "#9C9890" }}>{letters.length} cover letters</p>
        </div>
        <button style={S.btnPrimary} onClick={() => setEditing("new")}><Plus size={14} /> New Cover Letter</button>
      </div>

      {loading ? (
        <div style={{ fontFamily: "'Inter', sans-serif", color: "#9C9890" }}>Loading…</div>
      ) : letters.length === 0 ? (
        <div style={{ ...S.card, borderStyle: "dashed", textAlign: "center", padding: "50px 20px" }}>
          <Mail size={26} color="#D8D5CD" style={{ marginBottom: "12px" }} />
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "14px", fontWeight: 600, marginBottom: "6px" }}>No cover letters yet</div>
          <button style={S.btnPrimary} onClick={() => setEditing("new")}>Write your first one</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "14px" }}>
          {letters.map((l) => (
            <div key={l.id} style={S.card}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "13.5px", fontWeight: 600, marginBottom: "4px" }}>{l.title}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: "#9C9890", marginBottom: "14px" }}>
                {[l.job_title, l.company].filter(Boolean).join(" at ") || "No role set"}
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <button style={S.btnGhost} onClick={() => setEditing(l)}><Pencil size={12} /> Edit</button>
                <button style={S.btnGhost} onClick={() => duplicate(l.id)}><Copy size={12} /> Duplicate</button>
                <button style={{ ...S.btnGhost, color: "#B54A3F" }} onClick={() => remove(l.id)}><Trash2 size={12} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CoverLetterEditor({ letter, onClose }) {
  const [form, setForm] = useState({
    title: letter?.title || "Untitled Cover Letter",
    company: letter?.company || "",
    job_title: letter?.job_title || "",
    content: letter?.content || "",
    resume_id: letter?.resume_id || null,
  });
  const [resumes, setResumes] = useState([]);
  const [saveState, setSaveState] = useState("");
  const [error, setError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    resumesService.list().then(setResumes);
  }, []);

  const save = async () => { if(!form.title.trim()||!form.content.trim()){setError("Title and letter content are required.");return;} setSaveState("saving");setError("");try{if(letter)await coverLettersService.update(letter.id,form);else await coverLettersService.create(form);setSaveState("saved");setTimeout(onClose,500);}catch(e){setSaveState("");setError(e?.message||"Could not save the cover letter.");} };
  const generateWithAI = async () => { if(!form.job_title.trim()||!form.company.trim()){setError("Enter the company and job title first.");return;} setAiLoading(true);setError("");try{const r=await aiService.generateCoverLetterFromResume({resume_id: form.resume_id || null, job_title: form.job_title, company: form.company});if(r?.result)setForm(f=>({...f,content:r.result}));}catch(e){setError(e?.message||"Could not generate the cover letter.");}finally{setAiLoading(false);} };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <button onClick={onClose} style={{ display: "flex", alignItems: "center", gap: "5px", background: "none", border: "none", cursor: "pointer", color: "#6B7280", fontFamily: "'Inter', sans-serif", fontSize: "12.5px", marginBottom: "18px" }}>
        <ArrowLeft size={14} /> Back to Cover Letters
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "4px" }}>
        <div>
          <label style={S.label}>Title</label>
          <input style={S.input} value={form.title} onChange={set("title")} />
        </div>
        <div>
          <label style={S.label}>Linked resume</label>
          <select
            value={form.resume_id || ""}
            onChange={(e) => setForm((f) => ({ ...f, resume_id: e.target.value || null }))}
            style={{ ...S.input, background: "#fff" }}
          >
            <option value="">None</option>
            {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div>
          <label style={S.label}>Company</label>
          <input style={S.input} value={form.company} onChange={set("company")} />
        </div>
        <div>
          <label style={S.label}>Job title</label>
          <input style={S.input} value={form.job_title} onChange={set("job_title")} />
        </div>
      </div>

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><label style={S.label}>Letter content</label><button type="button" style={S.btnGhost} disabled={aiLoading} onClick={generateWithAI}>{aiLoading?"Generating…":"✨ Generate with AI"}</button></div>{error&&<div role="alert" style={{color:"#B54A3F",fontSize:12.5,marginBottom:10}}>{error}</div>}<textarea style={S.textarea} value={form.content} onChange={set("content")} placeholder="Dear Hiring Manager, …" />

      <button style={S.btnPrimary} onClick={save}>
        <Save size={14} /> {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved ✓" : "Save Cover Letter"}
      </button>
    </div>
  );
}
