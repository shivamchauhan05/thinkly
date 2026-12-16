"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Download, Plus, Printer, X } from "lucide-react";
import { adminRequest } from "@/lib/blog-api";
import { ghostButton, primaryButton } from "@/lib/admin-styles";
import PortalPage from "@/components/portal/PortalPage";
import PortalField from "@/components/portal/PortalField";
import { usePortalData } from "@/components/portal/usePortalData";
import styles from "@/components/portal/portal.module.css";
import { DOCUMENT_TYPES, documentType, newDocumentFields, paymentTotals } from "../../../server/portal-documents.mjs";
import DocumentPaper, { formatDate } from "./DocumentPaper";
import { paperStyles } from "./paper-styles";
import { exportDocument, readImage } from "./document-export";

const documentPath = "/api/portal/documents";
const dashboard = { href: "/admin", label: "Admin dashboard" };

export default function DocumentWorkspace({ type, startInCreateMode = false }) {
  const { label } = documentType(type);
  const records = usePortalData(documentPath);
  const [modal, setModal] = useState(() => startInCreateMode ? { fields: newDocumentFields(type) } : null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const list = records.data?.filter((record) => record.type === type);

  async function openSaved(id) {
    setError("");
    setOpening(true);
    try {
      setModal(await adminRequest(`${documentPath}/${id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setOpening(false);
    }
  }

  function updateList(saved) {
    const summary = { _id: saved._id, number: saved.number, type: saved.type, fields: saved.fields };
    records.setData((current) => [summary, ...(current || []).filter((record) => record._id !== saved._id)]);
  }

  return (
    <PortalPage title={label} back={dashboard}>
      <div className={styles.stack}>
        <nav className={styles.actions} aria-label="Document types">
          {Object.entries(DOCUMENT_TYPES).map(([key, config]) => (
            <Link key={key} href={`/admin/documents/${key}`} aria-current={key === type ? "page" : undefined}
              style={key === type ? primaryButton : ghostButton}>{config.label}</Link>
          ))}
        </nav>
        <section className={styles.panel}>
          <div className={styles.row}>
            <h2 className={styles.sectionTitle}>Saved documents</h2>
            <button type="button" style={primaryButton} disabled={opening} onClick={() => {
              setError("");
              setModal({ fields: newDocumentFields(type) });
            }}><Plus size={16} /> Create {label.toLowerCase()}</button>
          </div>
          {(error || records.error) && <p className={styles.error} role="alert">{error || records.error}</p>}
          {records.error && <button type="button" style={ghostButton} onClick={records.refresh}>Retry</button>}
          {!records.data && !records.error && <p role="status">Loading documents…</p>}
          {list?.length === 0 && <p className={styles.muted}>No {label.toLowerCase()} records yet.</p>}
          <ul className={styles.list}>
            {list?.map((record) => <li className={`${styles.item} ${styles.row}`} key={record._id}>
              <div><h3>{record.fields.name}</h3><p className={styles.muted}>{record.number} · {formatDate(record.fields.issuedOn)}</p></div>
              <button type="button" style={ghostButton} disabled={opening} onClick={() => openSaved(record._id)}>Open</button>
            </li>)}
          </ul>
        </section>
      </div>
      {modal && <DocumentModal type={type} initial={modal} onClose={() => setModal(null)} onSave={updateList} />}
    </PortalPage>
  );
}

function DocumentModal({ type, initial, onClose, onSave }) {
  const config = documentType(type);
  const titleId = useId();
  const dialog = useRef(null);
  const paper = useRef(null);
  const [saved, setSaved] = useState(initial._id ? initial : null);
  const [fields, setFields] = useState(() => ({ ...newDocumentFields(type), ...initial.fields }));
  const [logo, setLogo] = useState(initial.logo || "");
  const [signature, setSignature] = useState(initial.signature || "");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const payment = type === "invoice" || type === "receipt";
  const calculated = payment && fields.paymentType !== "custom" ? paymentTotals(fields) : null;

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);

  function close() {
    if (busy) return;
    if (dirty && !window.confirm("Close this document and discard unsaved changes?")) return;
    onClose();
  }

  async function upload(event, setImage) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setError("");
    if (file.size > 1_000_000 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Use a PNG, JPG, or WebP image up to 1 MB.");
      return;
    }
    setBusy(true);
    try {
      setImage(await readImage(file));
      setDirty(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const path = saved ? `${documentPath}/${saved._id}` : documentPath;
    try {
      const result = await adminRequest(path, {
        method: saved ? "PUT" : "POST", body: JSON.stringify({ type, fields, logo, signature }),
      });
      setSaved(result);
      setFields(result.fields);
      setDirty(false);
      onSave(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function download(print) {
    setBusy(true);
    setError("");
    try {
      await exportDocument(paper.current, saved.number, print);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby={titleId} className={`${styles.dialog} ${styles.panel}`} onCancel={(event) => {
      event.preventDefault();
      close();
    }}>
      <style>{paperStyles}</style>
      <header className={styles.row}>
        <div>
          <h2 id={titleId} className={styles.sectionTitle}>{saved ? config.label : `Create ${config.label.toLowerCase()}`}</h2>
          <p className={styles.muted}>{saved?.number || "A unique number is assigned when you save."}</p>
        </div>
        <button type="button" style={ghostButton} aria-label="Close document" onClick={close} disabled={busy}><X size={18} /></button>
      </header>
      <div className={styles.editor}>
        <form className={styles.stack} onSubmit={save}>
          <fieldset disabled={busy} className={styles.fieldGrid}>
            {config.fields.map((field) => {
              const isCalculated = field.key === "paidNow" && calculated;
              return <PortalField key={field.key} name={field.key} label={field.label}
                className={field.type === "textarea" || ["name", "companyEmail"].includes(field.key) ? styles.wide : undefined}
                as={field.choices ? "select" : field.type === "textarea" ? "textarea" : undefined}
                type={!field.choices && field.type !== "textarea" ? field.type || "text" : undefined}
                value={isCalculated ? (calculated.paid / 100).toFixed(2) : fields[field.key]}
                disabled={Boolean(isCalculated)} required={field.required} maxLength={field.maxLength ?? 120}
                min={field.type === "number" ? 0 : undefined} max={field.max} step={field.type === "number" ? "0.01" : undefined}
                onChange={(event) => {
                  const value = event.target.value;
                  setFields((current) => ({ ...current, [field.key]: value }));
                  setDirty(true);
                }}>
                {field.choices && <>
                  {!field.initial && <option value="">Select</option>}
                  {Object.entries(field.choices).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </>}
              </PortalField>;
            })}
            <PortalField label="Custom logo" type="file" className={styles.wide} accept="image/png,image/jpeg,image/webp" onChange={(event) => upload(event, setLogo)} />
            {logo && <button type="button" style={ghostButton} onClick={() => { setLogo(""); setDirty(true); }}>Use default logo</button>}
            {type === "offer" && <>
              <PortalField label="Signature image" type="file" className={styles.wide} accept="image/png,image/jpeg,image/webp" onChange={(event) => upload(event, setSignature)} />
              {signature && <button type="button" style={ghostButton} onClick={() => { setSignature(""); setDirty(true); }}>Remove signature</button>}
            </>}
          </fieldset>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {saved && !dirty && <p className={styles.success} role="status">Saved as {saved.number}</p>}
          <button type="submit" style={primaryButton} disabled={busy || Boolean(saved && !dirty)}>{busy ? "Working…" : saved ? "Save changes" : `Save ${config.label.toLowerCase()}`}</button>
        </form>
        <section className={styles.preview} aria-label="Document preview">
          <div className={styles.actions}>
            <button type="button" style={ghostButton} disabled={busy || dirty || !saved} onClick={() => download(false)}><Download size={16} /> Download HTML</button>
            <button type="button" style={ghostButton} disabled={busy || dirty || !saved} onClick={() => download(true)}><Printer size={16} /> Print / Save PDF</button>
          </div>
          <PaperPreview paper={paper}>
            <DocumentPaper type={type} fields={fields} number={saved?.number} logo={logo} signature={signature} paperRef={paper} />
          </PaperPreview>
        </section>
      </div>
    </dialog>
  );
}

function PaperPreview({ paper, children }) {
  const stage = useRef(null);
  const [size, setSize] = useState({ scale: 0.5, height: 562 });

  useEffect(() => {
    const measure = () => {
      const scale = Math.min(1, stage.current.clientWidth / paper.current.offsetWidth);
      setSize({ scale, height: paper.current.offsetHeight * scale });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage.current);
    observer.observe(paper.current);
    return () => observer.disconnect();
  }, [paper]);

  return <div className={styles.paperViewport}>
    <div className={styles.paperStage} ref={stage} style={{ height: size.height }}>
      <div style={{ transform: `scale(${size.scale})` }}>{children}</div>
    </div>
  </div>;
}
