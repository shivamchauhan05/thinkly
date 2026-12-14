"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import ArticleCard from "./article-card";
import styles from "./blog.module.css";

export default function BlogFeed({ posts }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(posts.map((post) => post.category).filter(Boolean))];
  const query = search.trim().toLowerCase();
  const results = posts.filter((post) => (
    (!category || post.category === category) &&
    [post.title, post.excerpt].some((text) => text?.toLowerCase().includes(query))
  ));
  const featured = !query && !category ? results.find((post) => post.featured) : null;
  const articles = results.filter((post) => post !== featured);

  return (
    <main className={styles.page}>
      <header className={styles.indexHero}>
        <div className={`${styles.shell} ${styles.indexIntro}`}>
          <div>
            <p className={styles.label}>ThinklyEdu Blog</p>
            <h1>Learn, build &amp; grow your career.</h1>
            <p className={styles.deck}>Practical guides, career tips and tech playbooks for students who want real experience.</p>
          </div>
          <div className={styles.searchBox}>
            <label htmlFor="blog-search">Search articles</label>
            <div className={styles.searchField}>
              <Search size={20} aria-hidden="true" />
              <input
                id="blog-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Try UX design or internships"
                aria-controls="blog-results"
              />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className={`${styles.shell} ${styles.indexContent}`}>
        <div className={styles.filters} role="group" aria-label="Filter articles by topic">
          {["", ...categories].map((topic) => (
            <button key={topic} type="button" aria-pressed={category === topic} onClick={() => setCategory(topic)}>
              {topic || "All articles"}
            </button>
          ))}
        </div>

        <section id="blog-results" aria-labelledby="blog-results-title">
          <div className={styles.resultsHeader}>
            <h2 id="blog-results-title">{category || (query ? "Search results" : "Articles")}</h2>
            <p aria-live="polite">{results.length} {results.length === 1 ? "article" : "articles"}</p>
          </div>
          {featured && <ArticleCard post={featured} featured />}
          {articles.length > 0 && (
            <div className={styles.cards}>
              {articles.map((post) => <ArticleCard key={post.slug} post={post} />)}
            </div>
          )}
          {results.length === 0 && <p className={styles.empty}>No articles found. Try a different search or topic.</p>}
        </section>
      </div>
    </main>
  );
}
