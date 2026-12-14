// Public URL prefix for blog links, set in next.config.ts from BLOG_HOST:
// "" when the blog has its own host (blog.ryushinwells.com), "/blog" otherwise.
// Internal route paths (revalidatePath, file layout) always use /blog.
export const blogBase = process.env.NEXT_PUBLIC_BLOG_BASE ?? "/blog";

export function blogPath(path = ""): string {
  return `${blogBase}${path}` || "/";
}
