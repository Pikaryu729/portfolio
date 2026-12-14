"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import * as store from "@/lib/blog/store";
import { requireAdmin } from "@/lib/blog/auth";
import { blogPath } from "@/lib/blog/paths";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/blog/images";

// Invalidate the entire blog layout so cached subdomain rewrites also refresh.
function revalidatePublic() {
  revalidatePath("/blog", "layout");
}

export async function createPostAction() {
  await requireAdmin();
  const post = await store.createDraft();
  redirect(blogPath(`/admin/${post.id}`));
}

export async function savePostAction(id: string, input: store.PostInput) {
  await requireAdmin();
  const post = await store.updatePost(id, input);
  if (post.status === "published") revalidatePublic();
  return post;
}

export async function setStatusAction(
  id: string,
  input: store.PostInput,
  status: store.PostStatus,
) {
  await requireAdmin();
  await store.updatePost(id, input);
  const post = await store.setStatus(id, status);
  revalidatePublic();
  return post;
}

export async function deletePostAction(id: string) {
  await requireAdmin();
  const post = await store.getPost(id);
  await store.deletePost(id);
  if (post) revalidatePublic();
}

export async function uploadImageAction(
  form: FormData,
): Promise<{ url: string } | { error: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File)) return { error: "Choose an image to upload." };
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "Use a PNG, JPEG, WebP, GIF or AVIF image." };
  if (file.size > MAX_IMAGE_BYTES)
    return { error: "Images must be 4 MB or smaller." };
  const blob = await put(`posts/${crypto.randomUUID()}.${ext}`, file, {
    access: "public",
    contentType: file.type,
  });
  return { url: blob.url };
}
