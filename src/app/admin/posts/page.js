"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, Edit3, LogOut, Plus, Trash2 } from "lucide-react";
import { adminRequest, clearToken, isAuthError } from "@/lib/blog-api";
import { BLOG_SITE_LABELS, DEFAULT_BLOG_SITE } from "../../../../server/blog-sites.mjs";
import { dangerButton, ghostButton, pageStyle, panelStyle, primaryButton, tagStyle } from "@/lib/admin-styles";
import styles from "../dashboard.module.css";

const siteEntries = Object.entries(BLOG_SITE_LABELS);
const smallButton = { ...ghostButton, padding: "9px 12px", fontSize: 12 };
const dashboardPanel = { ...panelStyle, padding: "clamp(18px, 4vw, 28px)" };

function postSites(post) {
  return post.sites ?? [DEFAULT_BLOG_SITE];
}

function WebsiteSection({ site, label, posts, published, loading, unavailable, onDelete }) {
  const ready = !loading && !unavailable;
  const drafts = posts.length - published;

  return (
    <section id={`site-${site}`} aria-labelledby={`heading-${site}`} tabIndex={-1} style={dashboardPanel} className={styles.site}>
      <header className={styles.sectionHeader}>
        <div>
          <h2 id={`heading-${site}`}>{label}</h2>
          {ready && (
            <p>{published} published · {drafts} {drafts === 1 ? "draft" : "drafts"}</p>
          )}
        </div>
        <Link
          href={{ pathname: "/admin/posts/new", query: { site } }}
          aria-label={`New article for ${label}`}
          style={{ ...smallButton, textDecoration: "none" }}
        >
          <Plus size={15} aria-hidden="true" /> New article
        </Link>
      </header>

      {loading && <p className={styles.empty}>Loading articles…</p>}
      {ready && posts.length === 0 && <p className={styles.empty}>No articles for this website yet.</p>}
      {ready && posts.length > 0 && (
        <ul className={styles.posts}>
          {posts.map((post) => {
            const live = post.published !== false;
            return (
              <li key={post._id} className={styles.post}>
                <div className={styles.details}>
                  <div className={styles.titleRow}>
                    <h3>{post.title}</h3>
                    <span style={tagStyle} className={live ? styles.live : styles.draft}>
                      {live ? "LIVE" : "DRAFT"}
                    </span>
                  </div>
                  <p>{[post.category, post.date, `/blog/${post.slug}`].filter(Boolean).join(" · ")}</p>
                </div>
                <div className={styles.actions}>
                  {live && site === DEFAULT_BLOG_SITE && (
                    <Link href={`/blog/${post.slug}`} target="_blank" style={{ ...smallButton, textDecoration: "none" }}>
                      View on ThinklyEdu
                    </Link>
                  )}
                  <Link href={`/admin/posts/${post._id}`} style={{ ...smallButton, textDecoration: "none" }}>
                    <Edit3 size={14} aria-hidden="true" /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(post)}
                    style={{ ...dangerButton, padding: smallButton.padding, fontSize: smallButton.fontSize }}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    adminRequest("/api/posts/admin")
      .then(setPosts)
      .catch((error) => {
        if (isAuthError(error)) {
          clearToken();
          router.replace("/admin/login");
          return;
        }
        setLoadError(error.message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleDelete(post) {
    const websites = postSites(post).map((site) => BLOG_SITE_LABELS[site]).join(", ");
    if (!window.confirm(`Delete "${post.title}" from ${websites}?`)) return;
    setDeleteError("");
    try {
      await adminRequest(`/api/posts/${post._id}`, { method: "DELETE" });
      setPosts((current) => current.filter((item) => item._id !== post._id));
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  function handleLogout() {
    clearToken();
    router.replace("/admin/login");
  }

  const sections = siteEntries.map(([site, label]) => {
    const sitePosts = posts.filter((post) => postSites(post).includes(site));
    return { site, label, posts: sitePosts, published: sitePosts.filter((post) => post.published !== false).length };
  });

  return (
    <main style={pageStyle}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');`}</style>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <Link href="/admin" className={styles.back}>
              <ArrowLeft size={14} aria-hidden="true" /> Admin dashboard
            </Link>
            <h1>Blog Manager</h1>
            <p>Create, edit, and publish articles.</p>
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={handleLogout} style={ghostButton}>
              <LogOut size={15} aria-hidden="true" /> Logout
            </button>
            <Link href="/admin/posts/new" style={{ ...primaryButton, textDecoration: "none" }}>
              <Plus size={16} aria-hidden="true" /> New article
            </Link>
          </div>
        </header>

        <nav aria-label="Blog websites" className={styles.jumpLinks}>
          {sections.map(({ site, label, posts: sitePosts }) => (
            <a key={site} href={`#site-${site}`} style={dashboardPanel} className={styles.jumpLink}>
              <span>{label}</span>
              <ArrowDown size={15} aria-hidden="true" />
              <span className={styles.articleCount}>
                {loading || loadError ? "—" : `${sitePosts.length} ${sitePosts.length === 1 ? "article" : "articles"}`}
              </span>
            </a>
          ))}
        </nav>

        {(loadError || deleteError) && <p role="alert" className={styles.error}>{loadError || deleteError}</p>}

        <div className={styles.sections} aria-busy={loading}>
          {sections.map((section) => (
            <WebsiteSection
              key={section.site}
              {...section}
              loading={loading}
              unavailable={Boolean(loadError)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
