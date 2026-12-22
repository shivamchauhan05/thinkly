"use client";

import { useState } from "react";
import PortalPage from "@/components/portal/PortalPage";
import PortalField from "@/components/portal/PortalField";
import { usePortalData } from "@/components/portal/usePortalData";
import s from "@/components/portal/portal.module.css";
import { getToken } from "@/lib/blog-api";
import { primaryButton } from "@/lib/admin-styles";
import { offer, validRecipient } from "@/lib/offer.mjs";

export default function Offers() {
  const accounts = usePortalData("/api/portal/interns");
  const [id, setId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [manual, setManual] = useState({ name: "", email: "", domain: "" });
  const selected = accounts.data?.find(p => p._id === id);
  const person = selected || manual;
  const recipient = { name: person.name.trim(), email: person.email.trim(), domain: person.domain?.trim() || "" };
  const preview = offer({ ...recipient, name: recipient.name || "Aditi" }, note.trim());
  const alreadySent = !!sent && sent === recipient.email;

  function edit(event) {
    setManual({ ...manual, [event.target.name]: event.target.value });
    setError("");
  }

  async function send(event) {
    event.preventDefault();
    if (!validRecipient(recipient)) return setError("Check the name and email address.");
    if (!window.confirm(`Send this offer to ${recipient.email}?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/intern-offers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + getToken() },
        body: JSON.stringify({ recipient, note }),
      });
      const result = await response.json();
      if (response.ok && result.sent) setSent(recipient.email);
      else setError(result.message || "Check Brevo before retrying.");
    } catch {
      setError("Sending interrupted. Check Brevo before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return <PortalPage title="Send an internship offer" back={{ href: "/admin/interns", label: "Intern accounts" }}>
    <div className={s.split}>
      <form onSubmit={send}>
        <fieldset disabled={busy} className={s.panel}>
          <div className={s.stack}>
            <h2 className={s.sectionTitle}>Recipient</h2>
            <PortalField label="Intern account" as="select" value={id} onChange={e => {
              setId(e.target.value);
              setNote("");
              setError("");
            }}>
              <option value="">Enter details manually</option>
              {accounts.data?.map(p => <option key={p._id} value={p._id}>{p.name} · {p.email}</option>)}
            </PortalField>
            {accounts.error && <p className={s.error}>{accounts.error}</p>}
            {!selected && <>
              <PortalField label="Full name" name="name" value={manual.name} onChange={edit} maxLength={120} required />
              <PortalField label="Email" name="email" type="email" value={manual.email} onChange={edit} maxLength={254} required />
              <PortalField label="Internship domain (optional)" name="domain" value={manual.domain} onChange={edit} maxLength={120} />
            </>}
            <PortalField as="textarea" label="Personal note (optional)" maxLength={1500}
              placeholder="Add a joining date or orientation details." value={note} onChange={e => setNote(e.target.value)} />
            {error && <p role="alert" className={s.error}>{error}</p>}
            {alreadySent && <p role="status" className={s.success}>Offer sent to {sent}.</p>}
            <button type="submit" style={primaryButton} disabled={busy || alreadySent}>
              {busy ? "Sending…" : alreadySent ? "Offer sent" : "Send offer email"}
            </button>
          </div>
        </fieldset>
      </form>
      <section className={s.panel}>
        <h2 className={s.sectionTitle}>{recipient.name ? "Email preview" : "Sample email"}</h2>
        <p className={s.muted}>Subject · {preview.subject}</p>
        <div dangerouslySetInnerHTML={{ __html: preview.html }} />
      </section>
    </div>
  </PortalPage>;
}
