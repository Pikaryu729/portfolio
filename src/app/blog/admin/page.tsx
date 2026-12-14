import { requireAdmin } from "@/lib/blog/auth";
import { blogPath } from "@/lib/blog/paths";
import Link from "next/link";
import { listAllPosts } from "@/lib/blog/store";
import { Button } from "@/components/ui/button";
import DarkModeToggle from "@/components/DarkModeToggle";
import { createPostAction } from "./actions";
import { logoutAction } from "./login/actions";
import { PostList } from "@/components/blog/admin/PostList";
import { NewPostButton } from "@/components/blog/admin/NewPostButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const posts = await listAllPosts();
  return (
    <>
      <header className="sticky top-0 z-40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <nav className="flex items-center gap-2 text-sm">
            <Link
              href={blogPath()}
              className="font-semibold tracking-tight hover:opacity-70"
            >
              Blog
            </Link>
            <span aria-hidden className="text-border">
              /
            </span>
            <span className="text-muted-foreground">Admin</span>
          </nav>
          <div className="flex items-center gap-2">
            <form action={logoutAction}>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
              >
                Sign out
              </Button>
            </form>
            <DarkModeToggle />
            <form action={createPostAction}>
              <NewPostButton />
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        <h1 className="font-display text-fade text-6xl leading-none">Posts</h1>
        <PostList posts={posts} />
      </main>
    </>
  );
}
