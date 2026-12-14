import { fetchPosts } from "@/lib/blog-api";
import BlogFeed from "./blog-feed";

export const metadata = {
  title: "Blog | ThinklyEdu",
  description: "Practical guides, career tips and tech playbooks for students who want real experience.",
  alternates: { canonical: "https://thinklyedu.com/blog" },
};

export default async function BlogPage() {
  const posts = await fetchPosts();
  const previews = posts.map(({ slug, title, excerpt, image, category, date, readTime, featured }) => ({
    slug, title, excerpt, image, category, date, readTime, featured,
  }));

  return <BlogFeed posts={previews} />;
}
