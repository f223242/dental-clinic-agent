"use client";

import { useState } from "react";

interface Appointment {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  status: "calling" | "done" | "failed" | "pending";
}

const AGENT_ID = 196517;

export default function Home() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", date: "", time: "" });
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleDispatch = async () => {
    if (!form.name || !form.phone || !form.date || !form.time) {
      showToast("Please fill in all fields.", "error");
      return;
    }
    const entry: Appointment = { id: Date.now().toString(), ...form, status: "calling" };
    setAppointments((prev) => [entry, ...prev]);
    setLoading(true);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: AGENT_ID,
          toNumber: form.phone,
          fromNumberId: phoneNumberId || undefined,
          context: { patient_name: form.name, appointment_date: form.date, appointment_time: form.time },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAppointments((prev) => prev.map((a) => a.id === entry.id ? { ...a, status: "done" } : a));
        showToast(`Call dispatched to ${form.name}!`);
        setForm({ name: "", phone: "", date: "", time: "" });
      } else {
        setAppointments((prev) => prev.map((a) => a.id === entry.id ? { ...a, status: "failed" } : a));
        showToast(data.error || "Call failed. Check your phone number setup.", "error");
      }
    } catch {
      setAppointments((prev) => prev.map((a) => a.id === entry.id ? { ...a, status: "failed" } : a));
      showToast("Network error. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: appointments.length,
    done: appointments.filter((a) => a.status === "done").length,
    active: appointments.filter((a) => a.status === "calling").length,
    failed: appointments.filter((a) => a.status === "failed").length,
  };

  const pill = (status: string) => {
    const map: Record<string, string> = {
      done: "background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.25)",
      calling: "background:rgba(59,130,246,0.12);color:#60a5fa;border:1px solid rgba(59,130,246,0.25)",
      failed: "background:rgba(239,68,68,0.12);color:#f87171;border:1px solid rgba(239,68,68,0.25)",
      pending: "background:rgba(148,163,184,0.1);color:#94a3b8;border:1px solid rgba(148,163,184,0.15)",
    };
    return map[status] || map.pending;
  };

  const inp: React.CSSProperties = {
    width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, outline: "none",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", fontFamily: "system-ui,sans-serif" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "18px 32px", display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.02)" }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(59,130,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🦷</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9" }}>Dental Clinic AI Agent</div>
          <div style={{ fontSize: 11, color: "#475569" }}>Agent ID: {AGENT_ID} · Omnidimension Voice Platform</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 99, padding: "4px 12px" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
          <span style={{ fontSize: 11, color: "#10b981", fontWeight: 500 }}>Live</span>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 24px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 24 }}>
          {[
            { label: "Total", value: stats.total, color: "#94a3b8" },
            { label: "Completed", value: stats.done, color: "#10b981" },
            { label: "In progress", value: stats.active, color: "#60a5fa" },
            { label: "Failed", value: stats.failed, color: "#f87171" },
          ].map((s) => (
            <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "14px 18px" }}>
              <div style={{ fontSize: 10, color: "#475569", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
              <div style={{ fontSize: 26, fontWeight: 600, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>

          {/* Form */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "22px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#cbd5e1", marginBottom: 18 }}>📞 Dispatch appointment call</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              <div>
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Patient name</div>
                <input style={inp} type="text" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Phone number</div>
                <input style={inp} type="tel" placeholder="+923001234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 10, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Date</div>
                  <input style={inp} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Time</div>
                  <input style={inp} type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Phone number ID <span style={{ color: "#1e293b" }}>(from Omnidimension, optional)</span></div>
                <input style={inp} type="text" placeholder="e.g. 42 — leave blank for default" value={phoneNumberId} onChange={(e) => setPhoneNumberId(e.target.value)} />
              </div>
              <button
                onClick={handleDispatch}
                disabled={loading}
                style={{ marginTop: 4, background: loading ? "rgba(59,130,246,0.25)" : "rgba(59,130,246,0.75)", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 10, padding: "12px", color: "#fff", fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }}
              >
                {loading ? "⏳ Dispatching..." : "📞 Dispatch call now"}
              </button>
            </div>
          </div>

          {/* Agent config */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px", flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#64748b", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.06em" }}>Agent configuration</div>
              {[
                ["Model", "GPT-4o Mini"],
                ["Transcription", "Soniox (EN + HI)"],
                ["Voice", "Cartesia TTS"],
                ["Call type", "Incoming"],
                ["Max duration", "10 minutes"],
                ["Interruptions", "Allowed (2+ words)"],
                ["Operating hours", "Mon–Sat, 9am–5pm"],
                ["Cost per min", "$0.115"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 12 }}>
                  <span style={{ color: "#475569" }}>{k}</span>
                  <span style={{ color: "#cbd5e1", fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.12)", borderRadius: 12, padding: "14px 18px" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#60a5fa", marginBottom: 6 }}>💡 Number attach karne ke baad</div>
              <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.7 }}>Omnidimension dashboard → Phone Numbers → ID copy karo → upar field mein daal do → call dispatch hogi.</div>
            </div>
          </div>
        </div>

        {/* Log */}
        <div style={{ marginTop: 20, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#cbd5e1", marginBottom: 14, display: "flex", justifyContent: "space-between" }}>
            <span>📋 Appointment log</span>
            <span style={{ fontSize: 12, color: "#475569", fontWeight: 400 }}>{appointments.length} entries</span>
          </div>
          {appointments.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#334155", fontSize: 13 }}>No appointments yet — dispatch a call above.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {appointments.map((a) => (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 9, border: "1px solid rgba(255,255,255,0.04)", fontSize: 13 }}>
                  <span style={{ flex: 1.5, fontWeight: 500, color: "#e2e8f0" }}>{a.name}</span>
                  <span style={{ flex: 1, color: "#475569" }}>{a.phone}</span>
                  <span style={{ flex: 1, color: "#475569" }}>{a.date} · {a.time}</span>
                  <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, fontWeight: 500 }} dangerouslySetInnerHTML={{ __html: `<span style="${pill(a.status)};padding:3px 10px;border-radius:99px;font-size:11px;font-weight:500">${a.status === "calling" ? "calling..." : a.status}</span>` }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 20, right: 20, background: toast.type === "success" ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)", border: `1px solid ${toast.type === "success" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`, borderRadius: 10, padding: "11px 16px", fontSize: 13, color: toast.type === "success" ? "#10b981" : "#f87171", maxWidth: 300 }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
