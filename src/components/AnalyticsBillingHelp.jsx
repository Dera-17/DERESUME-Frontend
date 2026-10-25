import React, { useState, useEffect, useCallback } from "react";
import {
  Eye,
  Download,
  Sparkles,
  CreditCard,
  LifeBuoy,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { dashboardService, supportService } from "../services/misc";

const cardStyle = {
  background: "#fff",
  border: "1px solid #E4E2DC",
  borderRadius: "8px",
  padding: "16px",
};

export function AnalyticsPanel() {
  const [data, setData] = useState(null);
  useEffect(() => {
    dashboardService.analytics().then(setData);
  }, []);

  if (!data)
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
          fontSize: "24px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        Analytics
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "14px",
          marginBottom: "24px",
        }}
      >
        {/* <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#9C9890",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
            }}
          >
            <Eye size={14} /> Total views
          </div>
          <div
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "26px",
              fontWeight: 600,
            }}
          >
            {data.total_views}
          </div>
        </div> */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#9C9890",
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
            }}
          >
            <Download size={14} /> Total downloads
          </div>
          <div
            style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: "26px",
              fontWeight: 600,
            }}
          >
            {data.total_downloads}
          </div>
        </div>
      </div>

      <h3
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "16px",
          fontWeight: 600,
          marginBottom: "10px",
        }}
      >
        By resume
      </h3>
      <div style={{ ...cardStyle, padding: 0, marginBottom: "24px" }}>
        {data.resumes.length === 0 ? (
          <div
            style={{
              padding: "20px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            No resumes yet.
          </div>
        ) : (
          data.resumes.map((r, i) => (
            <div
              key={r.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom:
                  i < data.resumes.length - 1 ? "1px solid #EDEBE4" : "none",
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
              }}
            >
              <span style={{ fontWeight: 600 }}>{r.title}</span>
              <span style={{ color: "#9C9890" }}>
                {r.views} views · {r.downloads} downloads · {r.completion}%
                complete
              </span>
            </div>
          ))
        )}
      </div>

      <h3
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "16px",
          fontWeight: 600,
          marginBottom: "10px",
        }}
      >
        AI usage by feature
      </h3>
      <div style={{ ...cardStyle, padding: 0 }}>
        {data.ai_usage_by_feature.length === 0 ? (
          <div
            style={{
              padding: "20px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            No AI tools used yet.
          </div>
        ) : (
          data.ai_usage_by_feature.map((f, i) => (
            <div
              key={f.feature}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom:
                  i < data.ai_usage_by_feature.length - 1
                    ? "1px solid #EDEBE4"
                    : "none",
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
              }}
            >
              <span style={{ fontWeight: 600, textTransform: "capitalize" }}>
                {f.feature.replace(/_/g, " ")}
              </span>
              <span style={{ color: "#9C9890" }}>{f.count} uses</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function BillingPanel() {
  const [data, setData] = useState(null);
  useEffect(() => {
    dashboardService.billing().then(setData);
  }, []);

  if (!data)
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
          fontSize: "24px",
          fontWeight: 600,
          marginBottom: "20px",
        }}
      >
        Billing
      </h1>
      <div
        style={{
          ...cardStyle,
          marginBottom: "22px",
          display: "flex",
          alignItems: "center",
          gap: "14px",
        }}
      >
        <CreditCard size={22} color="#2B3A67" />
        <div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "14px",
              fontWeight: 700,
              textTransform: "capitalize",
            }}
          >
            {data.subscription.plan} plan
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "12px",
              color: "#9C9890",
              textTransform: "capitalize",
            }}
          >
            {data.subscription.status}
            {data.subscription.renewal_date
              ? ` · renews ${new Date(data.subscription.renewal_date).toLocaleDateString()}`
              : ""}
          </div>
        </div>
      </div>

      <h3
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "16px",
          fontWeight: 600,
          marginBottom: "10px",
        }}
      >
        Payment history
      </h3>
      <div style={{ ...cardStyle, padding: 0 }}>
        {data.payment_history.length === 0 ? (
          <div
            style={{
              padding: "20px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            No payments yet — you're on the free plan.
          </div>
        ) : (
          data.payment_history.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid #EDEBE4",
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
              }}
            >
              <span>{new Date(p.created_at).toLocaleDateString()}</span>
              <span style={{ fontWeight: 600 }}>
                ${p.amount.toFixed(2)} {p.currency}
              </span>
              <span style={{ color: "#9C9890", textTransform: "capitalize" }}>
                {p.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function HelpPanel() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composing, setComposing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    subject: "",
    message: "",
    priority: "normal",
  });

  const load = useCallback(() => {
    setLoading(true);
    supportService
      .listMyTickets()
      .then(setTickets)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (!form.subject.trim() || !form.message.trim()) return;
    await supportService.createTicket(form);
    setForm({ subject: "", message: "", priority: "normal" });
    setComposing(false);
    await load();
  };

  if (selected)
    return (
      <TicketThread
        ticketId={selected}
        onBack={() => {
          setSelected(null);
          load();
        }}
      />
    );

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
            fontSize: "24px",
            fontWeight: 600,
          }}
        >
          Help & Support
        </h1>
        <button
          onClick={() => setComposing(!composing)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            background: "#2B3A67",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            padding: "9px 15px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <Plus size={14} /> {composing ? "Cancel" : "New ticket"}
        </button>
      </div>

      {composing && (
        <div style={{ ...cardStyle, marginBottom: "18px" }}>
          <input
            placeholder="Subject"
            value={form.subject}
            onChange={(e) =>
              setForm((f) => ({ ...f, subject: e.target.value }))
            }
            style={{
              width: "100%",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              padding: "9px 12px",
              border: "1px solid #E4E2DC",
              borderRadius: "6px",
              marginBottom: "10px",
            }}
          />
          <textarea
            placeholder="Describe your issue…"
            value={form.message}
            onChange={(e) =>
              setForm((f) => ({ ...f, message: e.target.value }))
            }
            style={{
              width: "100%",
              minHeight: "90px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              padding: "9px 12px",
              border: "1px solid #E4E2DC",
              borderRadius: "6px",
              marginBottom: "10px",
              resize: "vertical",
            }}
          />
          <button
            onClick={submit}
            style={{
              background: "#2B3A67",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              padding: "9px 15px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Submit ticket
          </button>
        </div>
      )}

      <div style={{ ...cardStyle, padding: 0 }}>
        {loading ? (
          <div
            style={{
              padding: "20px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "#9C9890",
            }}
          >
            Loading…
          </div>
        ) : tickets.length === 0 ? (
          <div style={{ padding: "30px 20px", textAlign: "center" }}>
            <LifeBuoy
              size={22}
              color="#D8D5CD"
              style={{ marginBottom: "10px" }}
            />
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                color: "#9C9890",
              }}
            >
              No support tickets yet.
            </div>
          </div>
        ) : (
          tickets.map((t, i) => (
            <div
              key={t.id}
              onClick={() => setSelected(t.id)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "14px 16px",
                borderBottom:
                  i < tickets.length - 1 ? "1px solid #EDEBE4" : "none",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
              }}
            >
              <span style={{ fontWeight: 600 }}>{t.subject}</span>
              <span style={{ color: "#9C9890", textTransform: "capitalize" }}>
                {t.status.replace("_", " ")}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TicketThread({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");

  const load = useCallback(async () => {
    const [t, m] = await Promise.all([
      supportService.getTicket(ticketId),
      supportService.listMessages(ticketId),
    ]);
    setTicket(t);
    setMessages(m);
  }, [ticketId]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async () => {
    if (!reply.trim()) return;
    await supportService.addMessage(ticketId, reply);
    setReply("");
    await load();
  };

  if (!ticket)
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
        <ArrowLeft size={14} /> Back to Help
      </button>
      <h2
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: "18px",
          fontWeight: 600,
          marginBottom: "4px",
        }}
      >
        {ticket.subject}
      </h2>
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          color: "#9C9890",
          marginBottom: "18px",
          textTransform: "capitalize",
        }}
      >
        {ticket.status.replace("_", " ")}
      </div>

      <div style={{ ...cardStyle, marginBottom: "14px" }}>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "13.5px",
            lineHeight: 1.6,
          }}
        >
          {ticket.message}
        </div>
      </div>
      {messages.map((m) => (
        <div
          key={m.id}
          style={{ ...cardStyle, marginBottom: "10px", background: "#FAFAF8" }}
        >
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13.5px",
              lineHeight: 1.6,
            }}
          >
            {m.message}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "11px",
              color: "#9C9890",
              marginTop: "6px",
            }}
          >
            {new Date(m.created_at).toLocaleString()}
          </div>
        </div>
      ))}

      <textarea
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="Write a reply…"
        style={{
          width: "100%",
          minHeight: "80px",
          fontFamily: "'Inter', sans-serif",
          fontSize: "13.5px",
          padding: "10px 12px",
          border: "1px solid #E4E2DC",
          borderRadius: "6px",
          marginTop: "10px",
          marginBottom: "10px",
          resize: "vertical",
        }}
      />
      <button
        onClick={send}
        style={{
          background: "#2B3A67",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          padding: "9px 15px",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        Send reply
      </button>
    </div>
  );
}
