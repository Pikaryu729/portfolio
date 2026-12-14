import { blogPath } from "@/lib/blog/paths";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getPublishedPost, listPublishedPosts } from "@/lib/blog/store";
import { formatDate, readingTime } from "@/lib/blog/format";
import { PostCard } from "@/components/blog/PostCard";
import { Markdown } from "@/components/blog/Markdown";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Render each post on first visit, then serve it from cache until a publish revalidates it.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt!,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await getPublishedPost((await params).slug);
  if (!post) notFound();
  const more = (await listPublishedPosts())
    .filter((p) => p.id !== post.id)
    .slice(0, 2);

  return (
    <>
      <ReadingProgress />
      <article className="pb-24">
        <div className="mx-auto max-w-6xl px-6 pt-10">
          <Link
            href={blogPath()}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            All posts
          </Link>
        </div>

        <header className="mx-auto max-w-4xl px-6 pt-14 pb-14 text-center md:pt-16">
          <time
            dateTime={post.publishedAt!}
            className="text-sm text-muted-foreground"
          >
            {formatDate(post.publishedAt!)}
          </time>
          <h1 className="font-display text-fade mt-6 text-5xl leading-[1.02] text-balance md:text-7xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {post.excerpt}
            </p>
          )}
          <div className="mt-8 flex items-center justify-center gap-3 text-sm">
            <Image
              src="/ryu.webp"
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
            />
            <span>{site.name}</span>
            <span className="text-muted-foreground">
              {readingTime(post.bodyMd)} min read
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-[42rem] px-6">
          <Markdown>{post.bodyMd}</Markdown>
        </div>
      </article>

      {more.length > 0 && (
        <aside className="border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="font-display text-fade text-4xl">Keep reading</h2>
            <div className="mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2">
              {more.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
