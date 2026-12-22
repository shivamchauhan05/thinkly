"use client";

import { useState } from "react";
import PortalPage from "@/components/portal/PortalPage";
import PortalField from "@/components/portal/PortalField";
import { usePortalData } from "@/components/portal/usePortalData";
import s from "@/components/portal/portal.module.css";
import { adminRequest } from "@/lib/blog-api";
import { primaryButton, ghostButton } from "@/lib/admin-styles";
import { parseOffers } from "@/lib/offer-import.mjs";
import { offer, validRecipient } from "../../../../../server/offer.mjs";

export default function Offers() {
  const accounts = usePortalData("/api/portal/interns");
  const [id, setId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [bulk, setBulk] = useState(false);
  const [rows, setRows] = useState([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState({});
  const [batchNote, setBatchNote] = useState("");
  const pending = rows.filter(row => results[row.email] !== "Sent");
  const [manual, setManual] = useState({ name: "", email: "", domain: "" });
  const selected = accounts.data?.find(p => p._id === id);
  const person = selected || manual;
  const recipient = { name: person.name.trim(), email: person.email.trim(), domain: person.domain?.trim() || "" };
  const sample = bulk ? rows[index] : recipient;
  const preview = offer(sample?.name ? sample : { name: "Aditi" }, (bulk ? batchNote : note).trim());
  const alreadySent = !!sent && sent === recipient.email;

  function edit(event) {
    setManual({ ...manual, [event.target.name]: event.target.value });
    setError("");
  }

  async function importFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setBusy(true);
    setError("");
    setRows([]);
    setResults({});
    setIndex(0);
    setBatchNote("");
    try {
      if (file.size > 2097152) throw Error("Choose a file up to 2 MB.");
      const { default: read } = await import("read-excel-file");
      const sheet = await read(file).catch(() => { throw Error("Unable to read this file. Save it as .xlsx and try again."); });
      setRows(parseOffers(sheet));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendBatch() {
    if (!pending.length || !window.confirm(`Send ${pending.length} individual offers? Keep this page open until sending finishes.`)) return;
    setBusy(true);
    setError("");
    for (const person of pending) {
      try {
        await sendOffer(person, batchNote);
        setResults(old => ({ ...old, [person.email]: "Sent" }));
      } catch (err) {
        setResults(old => ({ ...old, [person.email]: "Unconfirmed" }));
        setError(`${person.email} — ${err.status ? err.message : "Connection lost."} Check Brevo before retrying.`);
        break;
      }
    }
    setBusy(false);
  }

  async function sendOffer(recipient, note) {
    const result = await adminRequest("/api/portal/intern-offers", {
      method: "POST",
      body: JSON.stringify({ recipient, note }),
    });
    if (!result.sent) throw Error("Delivery unconfirmed");
  }

  async function send(event) {
    event.preventDefault();
    if (bulk) return sendBatch();
    if (!validRecipient(recipient)) return setError("Check the name and email address.");
    if (!window.confirm(`Send this offer to ${recipient.email}?`)) return;
    setBusy(true);
    setError("");
    try {
      await sendOffer(recipient, note);
      setSent(recipient.email);
    } catch (err) {
      setError(err.status ? err.message : "Sending interrupted. Check Brevo before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return <PortalPage title="Send Offer Emails" back={{ href: "/admin/interns", label: "Intern accounts" }}>
    <div className={s.split}>
      <form onSubmit={send}>
        <fieldset disabled={busy} className={s.panel}>
          <div className={s.stack}>
            <div className={s.actions}>
              {["Single email", "Import Excel"].map((label, i) =>
                <button key={label} type="button" aria-pressed={bulk === Boolean(i)}
                  style={bulk === Boolean(i) ? primaryButton : ghostButton}
                  onClick={() => { setBulk(Boolean(i)); setError(""); }}>{label}</button>)}
            </div>
            {bulk ? <>
              <div>
                <p className={s.muted}>Use Name, Email and optional Domain on the first sheet. Up to 100 recipients and 2 MB per file.</p>
                <a className={s.back} href="/intern-offers.xlsx" download>Download Excel template</a>
                <PortalField label="Choose workbook" type="file" accept=".xlsx" onChange={importFile} />
              </div>
              {!!rows.length && <>
                <strong role="status">{rows.length - pending.length} of {rows.length} sent</strong>
                <p className={s.muted}>Select a row to preview. Send includes all unsent recipients. Keep this page open to retain progress.</p>
                <div className={s.stack} style={{ maxHeight: 230, overflow: "auto" }}>
                  {rows.map((row, i) => <button type="button" key={row.email} aria-pressed={i === index}
                    style={{ ...ghostButton, justifyContent: "space-between", textAlign: "left", background: i === index ? "#edf3ff" : "white" }}
                    onClick={() => setIndex(i)}>
                    <span>{row.name}<br />{row.email}</span>
                    <span>{results[row.email] || "Ready"}</span>
                  </button>)}
                </div>
                <PortalField as="textarea" label="Note for all recipients (optional)" maxLength={1500}
                  value={batchNote} onChange={e => setBatchNote(e.target.value)} />
              </>}
              <button type="submit" style={primaryButton} disabled={busy || !pending.length}>
                {busy ? (rows.length ? "Sending…" : "Reading workbook…") : rows.length && !pending.length ? "All offers sent" : `Send offers (${pending.length})`}
              </button>
            </> : <>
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
            {alreadySent && <p role="status" className={s.success}>Offer sent to {sent}.</p>}
            <button type="submit" style={primaryButton} disabled={busy || alreadySent}>
              {busy ? "Sending…" : alreadySent ? "Offer sent" : "Send offer email"}
            </button>
            </>}
            {error && <p role="alert" className={s.error}>{error}</p>}
          </div>
        </fieldset>
      </form>
      <section className={s.panel}>
        <h2 className={s.sectionTitle}>{sample?.name ? "Email preview" : "Sample email"}</h2>
        <p className={s.muted}>Subject · {preview.subject}</p>
        <div dangerouslySetInnerHTML={{ __html: preview.html }} />
      </section>
    </div>
  </PortalPage>;
}
