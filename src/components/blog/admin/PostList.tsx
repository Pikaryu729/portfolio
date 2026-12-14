"use client";

import { blogPath } from "@/lib/blog/paths";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import type { Post } from "@/lib/blog/store";
import { formatShortDate } from "@/lib/blog/format";
import { deletePostAction } from "@/app/blog/admin/actions";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

const filters = [
  { key: "all", label: "All" },
  { key: "draft", label: "Drafts" },
  { key: "published", label: "Published" },
] as const;

export function PostList({ posts }: { posts: Post[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const shown =
    filter === "all" ? posts : posts.filter((p) => p.status === filter);
  const count = (k: string) =>
    k === "all" ? posts.length : posts.filter((p) => p.status === k).length;

  return (
    <>
      <div
        role="tablist"
        className="pill mt-10 inline-flex rounded-full p-1 text-sm"
      >
        {filters.map((f) => (
          <button
            key={f.key}
            role="tab"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              filter === f.key
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
            <span className="ml-1.5 tabular-nums opacity-60">
              {count(f.key)}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          {filter === "draft"
            ? "No drafts. Start a new post to write one."
            : "Nothing here yet. Start a new post."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border/60 border-y border-border/60">
          {shown.map((p) => (
            <PostRow key={p.id} post={p} />
          ))}
        </ul>
      )}
    </>
  );
}

function PostRow({ post }: { post: Post }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();

  return (
    <li
      className={cn(
        "group flex items-center gap-4 py-4",
        pending && "opacity-40",
      )}
    >
      <Link
        href={blogPath(`/admin/${post.id}`)}
        className="min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="block min-w-0">
          <p className="truncate font-medium tracking-[-0.01em]">
            {post.title || (
              <span className="text-muted-foreground">Untitled</span>
            )}
          </p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {post.excerpt || "No summary"}
          </p>
        </span>
      </Link>
      <StatusBadge status={post.status} />
      <time
        dateTime={post.updatedAt}
        className="hidden w-28 text-right text-sm tabular-nums text-muted-foreground sm:block"
      >
        {formatShortDate(post.updatedAt)}
      </time>
      <div className="flex w-[7.5rem] justify-end gap-1">
        {post.status === "published" && (
          <a
            href={blogPath(`/${post.slug}`)}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${post.title} on the blog`}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ExternalLink className="size-4" />
          </a>
        )}
        {confirming ? (
          <button
            onClick={() => start(() => deletePostAction(post.id))}
            onBlur={() => setConfirming(false)}
            autoFocus
            className="rounded-md bg-destructive px-2.5 text-xs font-medium text-white"
          >
            Delete post
          </button>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${post.title || "untitled post"}`}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </li>
  );
}
