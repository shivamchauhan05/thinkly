"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, GraduationCap, Lock } from "lucide-react";
import { publicRequest, setToken } from "@/lib/blog-api";
import { inputStyle, labelStyle, primaryButton } from "@/lib/admin-styles";
import { PortalBrand } from "./PortalShell";
import styles from "./portal.module.css";
import shellStyles from "./portal-shell.module.css";

export default function PortalLogin({ role }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isAdmin = role === "admin";

  async function handleSubmit(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setLoading(true);
    try {
      const data = await publicRequest(isAdmin ? "/api/auth/login" : "/api/auth/intern/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token, role);
      router.replace(`/${role}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={shellStyles.loginLayout}>
      <aside className={shellStyles.loginBrand}>
        <PortalBrand />
        <div className={shellStyles.loginMark} aria-hidden="true"><GraduationCap size={105} strokeWidth={1.3} /></div>
        <div className={shellStyles.loginBrandText}>
          <strong>ThinklyEdu</strong>
          <p>Learn. Grow. Excel.</p>
        </div>
      </aside>
      <div className={shellStyles.loginBody}>
        <Link href="/" className={styles.back}><ArrowLeft size={15} /> Back to site</Link>
        <div className={shellStyles.loginCard}>
          <h1 className={styles.title}>{isAdmin ? "Admin Login" : "Intern Login"}</h1>
          <p className={styles.muted}>{isAdmin ? "Manage blog posts, documents, and internships." : "Sign in with the account provided by your internship coordinator."}</p>
          <form onSubmit={handleSubmit} className={styles.stack}>
            <label><span style={labelStyle}>Email</span>
              <input name="email" type="email" autoComplete="username" required style={inputStyle} />
            </label>
            <label><span style={labelStyle}>Password</span>
              <input name="password" type="password" autoComplete="current-password" required style={inputStyle} />
            </label>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <button type="submit" disabled={loading} style={primaryButton}>
              <Lock size={15} /> {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
        <Link href={isAdmin ? "/intern/login" : "/admin/login"} className={styles.alternate}>
          {isAdmin ? "Intern login" : "Admin login"}
        </Link>
      </div>
    </main>
  );
}
