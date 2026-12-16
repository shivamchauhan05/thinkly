"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";
import { clearToken } from "@/lib/blog-api";
import { ghostButton, pageStyle } from "@/lib/admin-styles";
import styles from "./portal.module.css";

export default function PortalPage({ title, subtitle, back, role = "admin", children }) {
  const router = useRouter();
  return (
    <main style={pageStyle} className={styles.page}>
      <div className={styles.container}>
        {back && <Link href={back.href} className={styles.back}><ArrowLeft size={15} /> {back.label}</Link>}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.muted}>{subtitle}</p>}
          </div>
          <button type="button" style={ghostButton} onClick={() => {
            clearToken(role);
            router.replace(`/${role}/login`);
          }}><LogOut size={15} /> Sign out</button>
        </header>
        {children}
      </div>
    </main>
  );
}
