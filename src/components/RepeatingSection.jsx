import React, { useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

const S = {
  card: { background: "#fff", border: "1px solid #E4E2DC", borderRadius: "8px", padding: "16px 18px", marginBottom: "10px" },
  label: { display: "block", fontSize: "11.5px", fontWeight: 600, color: "#6B7280", marginBottom: "5px" },
  input: { width: "100%", fontSize: "13px", padding: "8px 10px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", fontFamily: "inherit", marginBottom: "12px" },
  textarea: { width: "100%", fontSize: "13px", padding: "8px 10px", border: "1px solid #E4E2DC", borderRadius: "6px", outline: "none", fontFamily: "inherit", marginBottom: "12px", minHeight: "72px", resize: "vertical" },
  row: { display: "flex", gap: "10px" },
  btnPrimary: { background: "#2B3A67", color: "#fff", border: "none", borderRadius: "6px", padding: "8px 14px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" },
  btnGhost: { background: "none", border: "1px solid #E4E2DC", borderRadius: "6px", padding: "8px 14px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", color: "#4A4740" },
  iconBtn: { background: "none", border: "none", cursor: "pointer", color: "#9C9890", padding: "4px" },
};

function FieldInput({ field, value, onChange }) {
  if (field.type === "textarea") {
    return <textarea style={S.textarea} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />;
  }
  if (field.type === "checkbox") {
    return (
      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginBottom: "12px", cursor: "pointer" }}>
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        {field.label}
      </label>
    );
  }
  return <input style={S.input} type={field.type || "text"} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />;
}

function ItemForm({ fields, initial, onSave, onCancel }) {
  const [values, setValues] = useState(initial || {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const missing = fields
      .filter((field) => field.required && field.type !== "checkbox")
      .find((field) => !String(values[field.key] ?? "").trim());

    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }

    try {
      setError("");
      setSaving(true);
      await onSave(values);
    } catch (err) {
      setError(err?.message || "Could not save this item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ ...S.card, background: "#FAFAF8" }}>
      {fields.map((f) =>
        f.type === "checkbox" ? (
          <FieldInput key={f.key} field={f} value={values[f.key]} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />
        ) : (
          <div key={f.key}>
            <label style={S.label}>{f.label}{f.required && " *"}</label>
            <FieldInput field={f} value={values[f.key]} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />
          </div>
        )
      )}
      {error && <div role="alert" style={{ color: "#B54A3F", fontSize: "12px", marginBottom: "10px" }}>{error}</div>}
      <div style={S.row}>
        <button style={{ ...S.btnPrimary, opacity: saving ? 0.65 : 1 }} disabled={saving} onClick={submit}>
          <Check size={13} /> {saving ? "Saving…" : "Save"}
        </button>
        <button style={S.btnGhost} disabled={saving} onClick={onCancel}><X size={13} /> Cancel</button>
      </div>
    </div>
  );
}

export default function RepeatingSection({ title, description, items = [], fields, renderSummary, onAdd, onUpdate, onDelete, emptyLabel }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
        <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: "16px", fontWeight: 600 }}>{title}</h3>
        {!adding && (
          <button style={S.btnGhost} onClick={() => setAdding(true)}>
            <Plus size={13} /> Add
          </button>
        )}
      </div>
      {description && <p style={{ fontSize: "12.5px", color: "#9C9890", marginBottom: "12px" }}>{description}</p>}

      {items.length === 0 && !adding && (
        <div style={{ fontSize: "13px", color: "#9C9890", padding: "14px 0" }}>{emptyLabel || "Nothing added yet."}</div>
      )}

      {items.map((item) =>
        editingId === item.id ? (
          <ItemForm
            key={item.id}
            fields={fields}
            initial={item}
            onCancel={() => setEditingId(null)}
            onSave={async (values) => {
              await onUpdate(item.id, values);
              setEditingId(null);
            }}
          />
        ) : (
          <div key={item.id} style={{ ...S.card, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
            <div style={{ minWidth: 0, flex: 1 }}>{renderSummary(item)}</div>
            <div style={{ display: "flex", gap: "2px", flexShrink: 0 }}>
              <button aria-label={`Edit ${title}`} style={S.iconBtn} onClick={() => setEditingId(item.id)}><Pencil size={14} /></button>
              <button
                aria-label={`Delete ${title}`}
                disabled={deletingId === item.id}
                style={{ ...S.iconBtn, color: "#B54A3F", opacity: deletingId === item.id ? 0.5 : 1 }}
                onClick={async () => {
                  if (!window.confirm("Delete this item? This action cannot be undone.")) return;
                  try {
                    setDeletingId(item.id);
                    await onDelete(item.id);
                  } finally {
                    setDeletingId(null);
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )
      )}

      {adding && (
        <ItemForm
          fields={fields}
          onCancel={() => setAdding(false)}
          onSave={async (values) => {
            await onAdd(values);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
