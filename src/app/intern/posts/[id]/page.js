import PostEditor from "@/components/PostEditor";

export default async function EditInternPostPage({ params }) {
  const { id } = await params;
  return <PostEditor key={id} role="intern" postId={id} />;
}
