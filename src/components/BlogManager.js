"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, Edit3, Plus, Trash2 } from "lucide-react";
import { INTERN_POSTS_API, adminRequest } from "@/lib/blog-api";
import { BLOG_SITE_LABELS, DEFAULT_BLOG_SITE } from "../../server/blog-sites.mjs";
import { dangerButton, ghostButton, panelStyle, primaryButton, tagStyle } from "@/lib/admin-styles";
import PortalPage from "@/components/portal/PortalPage";
import { usePortalData } from "@/components/portal/usePortalData";
import styles from "./blog-manager.module.css";

const siteEntries = Object.entries(BLOG_SITE_LABELS);
const smallButton = { ...ghostButton, padding: "9px 12px", fontSize: 12 };
const dashboardPanel = { ...panelStyle, padding: "clamp(18px, 4vw, 28px)" };

function postSites(post) {
  return post.sites ?? [DEFAULT_BLOG_SITE];
}

function WebsiteSection({ site, label, posts, published, loading, unavailable, basePath, onDelete }) {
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
          href={{ pathname: `${basePath}/new`, query: { site } }}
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
                  <Link href={`${basePath}/${post._id}`} style={{ ...smallButton, textDecoration: "none" }}>
                    <Edit3 size={14} aria-hidden="true" /> Edit
                  </Link>
                  {onDelete && <button
                    type="button"
                    onClick={() => onDelete(post)}
                    style={{ ...dangerButton, padding: smallButton.padding, fontSize: smallButton.fontSize }}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function BlogManager({ role = "admin" }) {
  const isAdmin = role === "admin";
  const basePath = `/${role}/posts`;
  const { data, setData, error: loadError, refresh } = usePortalData(
    isAdmin ? "/api/posts/admin" : INTERN_POSTS_API,
    role,
  );
  const posts = data || [];
  const loading = !data && !loadError;
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(post) {
    const websites = postSites(post).map((site) => BLOG_SITE_LABELS[site]).join(", ");
    if (!window.confirm(`Delete "${post.title}" from ${websites}?`)) return;
    setDeleteError("");
    try {
      await adminRequest(`/api/posts/${post._id}`, { method: "DELETE" });
      setData((current) => current.filter((item) => item._id !== post._id));
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  const sections = siteEntries.map(([site, label]) => {
    const sitePosts = posts.filter((post) => postSites(post).includes(site));
    return { site, label, posts: sitePosts, published: sitePosts.filter((post) => post.published !== false).length };
  });

  return (
    <PortalPage title="Blog Manager" subtitle={isAdmin ? "Create, edit, and publish articles." : "Create and publish your articles on ThinklyEdu, Thinkly Tutor, and Royal Wood Work."}
      action={<Link href={`${basePath}/new`} style={{ ...primaryButton, textDecoration: "none" }}>
        <Plus size={16} aria-hidden="true" /> New article
      </Link>}>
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
        {loadError && <button type="button" style={ghostButton} onClick={refresh}>Retry</button>}

        <div className={styles.sections} aria-busy={loading}>
          {sections.map((section) => (
            <WebsiteSection
              key={section.site}
              {...section}
              loading={loading}
              unavailable={Boolean(loadError)}
              basePath={basePath}
              onDelete={isAdmin ? handleDelete : undefined}
            />
          ))}
        </div>
    </PortalPage>
  );
}
