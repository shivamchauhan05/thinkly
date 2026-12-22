"use client";

import { useState } from "react";
import Link from "next/link";
import { adminRequest } from "@/lib/blog-api";
import { ghostButton, primaryButton } from "@/lib/admin-styles";
import PortalPage from "@/components/portal/PortalPage";
import PortalField from "@/components/portal/PortalField";
import { usePortalData } from "@/components/portal/usePortalData";
import styles from "@/components/portal/portal.module.css";

export default function InternAccounts() {
  const accounts = usePortalData("/api/portal/interns");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setMessage("");
    setError("");
    setPending(true);
    try {
      const intern = await adminRequest("/api/portal/interns", { method: "POST", body: JSON.stringify(fields) });
      accounts.setData((list) => [intern, ...(list || [])]);
      setMessage(`Account created for ${intern.email}. Share the sign-in details with the intern.`);
      form.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <PortalPage title="Intern Accounts" back={{ href: "/admin", label: "Admin dashboard" }}
      action={<Link href="/admin/interns/offers" style={primaryButton}>Send offer emails</Link>}>
      <div className={styles.split}>
        <section className={styles.panel} id="create-account">
          <h2 className={styles.sectionTitle}>Create intern account</h2>
          <form className={styles.stack} onSubmit={create}>
            <PortalField label="Full name" name="name" autoComplete="off" maxLength={120} required />
            <PortalField label="Email" name="email" type="email" autoComplete="off" maxLength={254} required />
            <PortalField label="Internship domain" name="domain" maxLength={120} />
            <PortalField label="Initial password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
            <button type="submit" style={primaryButton} disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            {message && <p role="status" className={styles.success}>{message}</p>}
          </form>
        </section>
        <section className={styles.panel}>
          <h2 className={styles.sectionTitle}>Interns</h2>
          {accounts.error && <p role="alert" className={styles.error}>{accounts.error} <button onClick={accounts.refresh} style={ghostButton}>Retry</button></p>}
          {!accounts.data && !accounts.error && <p role="status">Loading accounts…</p>}
          {accounts.data?.length === 0 && <p className={styles.muted}>No intern accounts yet.</p>}
          <ul className={styles.list}>
            {accounts.data?.map((intern) => <li key={intern._id} className={styles.item}>
              <h3>{intern.name}</h3><p className={styles.muted}>{[intern.email, intern.domain].filter(Boolean).join(" · ")}</p>
            </li>)}
          </ul>
          <Link className={styles.alternate} href="/admin/tasks">Assign a task</Link>
        </section>
      </div>
    </PortalPage>
  );
}
