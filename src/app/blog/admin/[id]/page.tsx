import { requireAdmin } from "@/lib/blog/auth";
import { notFound } from "next/navigation";
import { getPost } from "@/lib/blog/store";
import { PostEditor } from "@/components/blog/editor/PostEditor";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  return <PostEditor post={post} />;
}
