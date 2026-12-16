import Link from "next/link";
import { Award, ClipboardList, FileText, Newspaper, Receipt, Users } from "lucide-react";
import PortalPage from "@/components/portal/PortalPage";
import styles from "@/components/portal/portal.module.css";

const actions = [
  ["Blog Manager", "Create, edit, publish, and delete blog posts.", "/admin/posts", Newspaper],
  ["Intern Accounts", "Create sign-in credentials and view intern accounts.", "/admin/interns", Users],
  ["Intern Tasks", "Assign tasks and review submissions.", "/admin/tasks", ClipboardList],
  ["Offer Letters", "Create and export internship offer letters.", "/admin/documents/offer", FileText],
  ["Invoices & Receipts", "Create invoices and record payments.", "/admin/documents/invoice", Receipt],
  ["Certificates", "Issue internship completion certificates.", "/admin/documents/certificate", Award],
];

export default function AdminDashboard() {
  return (
    <PortalPage title="Admin Dashboard">
      <nav className={styles.tiles} aria-label="Admin tools">
        {actions.map(([label, description, href, Icon]) => (
          <Link key={href} href={href} className={styles.tile}>
            <Icon size={24} aria-hidden="true" />
            <strong>{label}</strong>
            <p className={styles.muted}>{description}</p>
          </Link>
        ))}
      </nav>
    </PortalPage>
  );
}
