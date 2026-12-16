"use client";

import { useState } from "react";
import Link from "next/link";
import { portalRequest } from "@/lib/blog-api";
import { ghostButton, primaryButton } from "@/lib/admin-styles";
import PortalPage from "./PortalPage";
import PortalField from "./PortalField";
import { usePortalSession } from "./PortalSession";
import { usePortalData } from "./usePortalData";
import { formatDate } from "@/components/documents/DocumentPaper";
import styles from "./portal.module.css";

const statuses = {
  assigned: "Assigned",
  "in-progress": "In progress",
  submitted: "Submitted",
  completed: "Completed",
};

export default function TaskBoard({ role, initialFilter = "" }) {
  const admin = role === "admin";
  const account = usePortalSession();
  const path = admin ? "/api/portal/tasks" : "/api/portal/intern/tasks";
  const tasks = usePortalData(path, role);
  const [filter, setFilter] = useState(Object.hasOwn(statuses, initialFilter) ? initialFilter : "");
  const visible = tasks.data?.filter((task) => !filter || task.status === filter);

  function update(task) {
    tasks.setData((current) => [task, ...(current || []).filter((record) => record._id !== task._id)]);
  }

  return (
    <PortalPage title={admin ? "Intern Tasks" : `Welcome, ${account.name || "intern"}`}
      subtitle={admin ? undefined : [account.domain, account.email].filter(Boolean).join(" · ")}
      back={admin ? { href: "/admin", label: "Admin dashboard" } : undefined}>
      <div className={admin ? styles.split : styles.stack}>
        {admin && <AssignTask onCreated={update} />}
        <section className={styles.panel}>
          <div className={styles.row}>
            <h2 className={styles.sectionTitle}>{admin ? "Assigned tasks" : "My tasks"}</h2>
            <div className={styles.actions}>
              <PortalField label="Status" as="select" value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="">All tasks</option>
                {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </PortalField>
              <button type="button" style={ghostButton} onClick={tasks.refresh}>Refresh</button>
            </div>
          </div>
          {tasks.error && <p role="alert" className={styles.error}>{tasks.error}</p>}
          {!tasks.data && !tasks.error && <p role="status">Loading tasks…</p>}
          {visible?.length === 0 && <p className={styles.muted}>{filter ? "No tasks with this status." : "No tasks assigned yet."}</p>}
          <ul className={styles.list}>
            {visible?.map((task) => <Task key={task._id} task={task} role={role} path={path} onUpdated={update} />)}
          </ul>
        </section>
      </div>
    </PortalPage>
  );
}

function AssignTask({ onCreated }) {
  const accounts = usePortalData("/api/portal/interns");
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(false);

  async function assign(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFeedback(null);
    setPending(true);
    try {
      const task = await portalRequest("admin", "/api/portal/tasks", {
        method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      onCreated(task);
      form.reset();
      setFeedback({ success: `Assigned to ${task.internId.name}.` });
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.panel} id="assign-task">
      <h2 className={styles.sectionTitle}>Assign a task</h2>
      {accounts.error && <p role="alert" className={styles.error}>{accounts.error} <button onClick={accounts.refresh} style={ghostButton}>Retry</button></p>}
      {accounts.data?.length === 0 && <p className={styles.muted}><Link className={styles.alternate} href="/admin/interns">Create an intern account</Link></p>}
      <form onSubmit={assign} className={styles.stack}>
        <PortalField label="Intern" as="select" name="internId" required defaultValue="">
          <option value="">Select an intern</option>
          {accounts.data?.map((intern) => <option key={intern._id} value={intern._id}>{intern.name} ({intern.email})</option>)}
        </PortalField>
        <PortalField label="Task title" name="title" maxLength={120} required />
        <PortalField label="Instructions" as="textarea" name="description" maxLength={4000} required />
        <PortalField label="Due date (optional)" name="dueDate" type="date" />
        <button style={primaryButton} disabled={pending || !accounts.data?.length}>{pending ? "Assigning…" : "Assign task"}</button>
        {feedback?.error && <p role="alert" className={styles.error}>{feedback.error}</p>}
        {feedback?.success && <p role="status" className={styles.success}>{feedback.success}</p>}
      </form>
    </section>
  );
}

function Task({ task, role, path, onUpdated }) {
  const admin = role === "admin";
  const canSubmit = !admin && ["assigned", "in-progress"].includes(task.status);
  const canReview = admin && task.status === "submitted";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function change(status, details = {}) {
    setBusy(true);
    setError("");
    try {
      const updated = await portalRequest(role, `${path}/${task._id}`, {
        method: "PATCH", body: JSON.stringify({ status, ...details }),
      });
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={styles.item}>
      <div className={styles.row}>
        <div><h3>{task.title}</h3>
          <p className={styles.muted}>{[admin && (task.internId?.name || "Intern"), task.dueDate && `Due ${formatDate(task.dueDate)}`].filter(Boolean).join(" · ")}</p>
        </div>
        <span className={styles.status} data-status={task.status}>{statuses[task.status]}</span>
      </div>
      <p className={styles.bodyText}>{task.description}</p>
      {task.review && <div><strong>Admin feedback</strong><p className={styles.bodyText}>{task.review}</p></div>}
      {task.submission && <div><strong>Latest submission</strong><p className={styles.bodyText}>{task.submission}</p></div>}
      {canSubmit && (
        <form className={styles.stack} onSubmit={(event) => {
          event.preventDefault();
          change("submitted", Object.fromEntries(new FormData(event.currentTarget)));
        }}>
          <PortalField label="Submission notes or work link" as="textarea" name="submission" maxLength={4000} required />
          <div className={styles.actions}>
            {task.status === "assigned" && <button type="button" style={ghostButton} disabled={busy} onClick={() => change("in-progress")}>Start task</button>}
            <button style={primaryButton} disabled={busy}>Submit for review</button>
          </div>
        </form>
      )}
      {canReview && (
        <form className={styles.stack} onSubmit={(event) => {
          event.preventDefault();
          const status = event.nativeEvent.submitter?.value || "completed";
          change(status, Object.fromEntries(new FormData(event.currentTarget)));
        }}>
          <PortalField label="Feedback (required when requesting changes)" as="textarea" name="review" maxLength={4000} />
          <div className={styles.actions}>
            <button style={primaryButton} value="completed" disabled={busy}>Mark complete</button>
            <button style={ghostButton} value="in-progress" disabled={busy}>Request changes</button>
          </div>
        </form>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </li>
  );
}
