import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, ChevronDown, Clock3 } from "lucide-react";
import { POSTS } from "@/lib/blog-data";
import { fetchPosts, fetchPostBySlug } from "@/lib/blog-api";
import { formatArticleContent } from "../article-content.mjs";
import ArticleCard from "../article-card";
import styles from "../blog.module.css";

const SITE_URL = "https://thinklyedu.com";
const defaultCover = "/build.jpg";

function absoluteImage(image) {
  try {
    const url = new URL(image || defaultCover, SITE_URL);
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
    // Use the site cover for invalid social preview URLs.
  }
  return `${SITE_URL}${defaultCover}`;
}

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post) return { title: "Article not found | ThinklyEdu" };

  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = absoluteImage(post.image);
  return {
    title: `${post.title} | ThinklyEdu Blog`,
    description: post.excerpt,
    keywords: [post.category, "Thinklyedu", "digital services", "blog"],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: "article",
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

function ContentBlock({ block, sectionId }) {
  switch (block.type) {
    case "heading":
      return <h2 id={sectionId}>{block.text}</h2>;
    case "faq":
      return (
        <section className={styles.faq} aria-labelledby={sectionId}>
          <h2 id={sectionId}>{block.text}</h2>
          {block.entries.map(({ question, answer }, index) => (
            <details key={`${index}-${question}`} open={index === 0}>
              <summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      );
    case "list":
      return <ul>{block.items.map((item, index) => <li key={index}>{item}</li>)}</ul>;
    case "quote":
      return <blockquote>{block.text}</blockquote>;
    case "image":
      return block.url && (
        <figure>
          <Image src={block.url} alt={block.text || ""} width={900} height={500} />
          {block.text && <figcaption>{block.text}</figcaption>}
        </figure>
      );
    default:
      return <p>{block.text}</p>;
  }
}

function ArticleOutline({ outline }) {
  return (
    <nav aria-label="On this page" className={styles.outline}>
      <p>On this page</p>
      <ul>
        {Array.from(outline.values(), ({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}
      </ul>
    </nav>
  );
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post) notFound();

  const allPosts = await fetchPosts();
  const related = allPosts.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0, 3);
  const content = formatArticleContent(post.content ?? []);
  const outline = new Map();
  for (const [index, block] of content.entries()) {
    if (block.type === "heading" || block.type === "faq") {
      outline.set(index, { id: `article-section-${index + 1}`, text: block.text });
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: absoluteImage(post.image),
    articleSection: post.category,
    publisher: { "@type": "Organization", name: "Thinklyedu", url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/blog/${post.slug}` },
  };

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article>
        <header className={styles.articleHero}>
          <div className={styles.shell}>
            <Link href="/blog" className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Back to blog</Link>
            <div className={styles.articleIntro}>
              <div>
                {post.category && <p className={styles.label}>{post.category}</p>}
                <h1>{post.title}</h1>
                {post.excerpt && <p className={styles.deck}>{post.excerpt}</p>}
                <div className={styles.articleMeta}>
                  {post.author && <span className={styles.byline}>{post.author}</span>}
                  {post.date && <span><CalendarDays size={16} aria-hidden="true" /> {post.date}</span>}
                  {post.readTime && <span><Clock3 size={16} aria-hidden="true" /> {post.readTime}</span>}
                </div>
              </div>
              <div className={styles.articleCover}>
                <Image src={post.image || defaultCover} alt="" fill sizes="(max-width: 820px) 100vw, 635px" preload />
              </div>
            </div>
          </div>
        </header>

        <div className={`${styles.shell} ${styles.readingLayout} ${outline.size ? styles.withOutline : ""}`}>
          {outline.size > 0 && <ArticleOutline outline={outline} />}
          <div className={styles.prose}>
            {content.map((block, index) => <ContentBlock key={index} block={block} sectionId={outline.get(index)?.id} />)}

            {post.service?.label && post.service?.href && (
              <section className={styles.service} aria-label="Related service">
                <h2>Need help with {String(post.service.label).toLowerCase()}?</h2>
                <p>Our team can help you plan, build and launch. Get a free, no-obligation quote.</p>
                <Link href={post.service.href}>Explore {post.service.label} <ArrowRight size={16} aria-hidden="true" /></Link>
              </section>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-articles">
          <div className={styles.shell}>
            <h2 id="related-articles">More in {post.category}</h2>
            <div className={styles.cards}>
              {related.map((item) => <ArticleCard key={item.slug} post={item} />)}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
