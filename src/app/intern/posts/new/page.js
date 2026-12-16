import PostEditor from "@/components/PostEditor";
import { BLOG_SITES, DEFAULT_BLOG_SITE } from "../../../../../server/blog-sites.mjs";

export default async function NewInternPostPage({ searchParams }) {
  const { site } = await searchParams;
  const initialSite = BLOG_SITES.includes(site) ? site : DEFAULT_BLOG_SITE;
  return <PostEditor key={initialSite} role="intern" initialSite={initialSite} />;
}
