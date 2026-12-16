"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import styles from "./portal.module.css";

export default function PortalPage({ title, subtitle, back, action, children }) {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {back && <Link href={back.href} className={styles.back}><ArrowLeft size={15} /> {back.label}</Link>}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.muted}>{subtitle}</p>}
          </div>
          {action}
        </header>
        {children}
      </div>
    </main>
  );
}
