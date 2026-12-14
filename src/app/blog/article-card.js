import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./blog.module.css";

export default function ArticleCard({ post, featured = false }) {
  return (
    <Link href={`/blog/${post.slug}`} className={`${styles.card} ${featured ? styles.featured : ""}`}>
      <div className={styles.cardImage}>
        <Image
          src={post.image || "/build.jpg"}
          alt=""
          fill
          sizes={featured ? "(max-width: 740px) 100vw, 600px" : "(max-width: 640px) 100vw, (max-width: 960px) 50vw, 380px"}
        />
      </div>
      <div className={styles.cardText}>
        <div className={styles.cardMeta}>
          {post.category && <span className={styles.category}>{post.category}</span>}
          <span>{[post.date, post.readTime].filter(Boolean).join(" · ")}</span>
        </div>
        <h3>{post.title}</h3>
        {post.excerpt && <p>{post.excerpt}</p>}
        <span className={styles.cardAction} aria-hidden="true">Read article <ArrowUpRight size={16} /></span>
      </div>
    </Link>
  );
}
