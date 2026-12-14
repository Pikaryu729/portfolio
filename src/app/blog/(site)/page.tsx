import { listPublishedPosts } from "@/lib/blog/store";
import { PostCard } from "@/components/blog/PostCard";

// Read posts at request time so builds never depend on database access.
export const dynamic = "force-dynamic";

export default async function BlogIndex() {
  const posts = await listPublishedPosts();
  const featured = posts.slice(0, 2);
  const rest = posts.slice(2);

  return (
    <div className="mx-auto max-w-6xl px-6">
      <section className="flex flex-col gap-6 pt-20 pb-14 md:flex-row md:items-end md:justify-between md:pt-24">
        <h1 className="font-display text-fade text-7xl leading-none md:text-8xl">
          Blog
        </h1>
        <p className="max-w-sm text-muted-foreground text-pretty md:pb-3 md:text-right">
          Notes on building software: systems, interfaces, and what changes when
          you work with AI every day.
        </p>
      </section>

      {posts.length === 0 ? (
        <p className="pill rounded-2xl py-20 text-center text-muted-foreground">
          No posts yet. Check back soon.
        </p>
      ) : (
        <div className="pb-28">
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {featured.map((p) => (
              <PostCard key={p.id} post={p} featured />
            ))}
          </div>
          {rest.length > 0 && (
            <div className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
