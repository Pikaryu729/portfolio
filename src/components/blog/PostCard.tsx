import { blogPath } from "@/lib/blog/paths";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/blog/store";
import { formatShortDate } from "@/lib/blog/format";
import { PostCover } from "./PostCover";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function PostCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  return (
    <Link
      href={blogPath(`/${post.slug}`)}
      className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <PostCover
        slug={post.slug}
        title={post.title}
        size={featured ? "lg" : "md"}
        className="transition-[border-color,transform] duration-300 ease-out group-hover:border-white/25"
      />
      <h3
        className={cn(
          "mt-5 tracking-[-0.02em] text-balance transition-opacity group-hover:opacity-75",
          featured ? "text-[1.75rem] leading-tight" : "text-lg leading-snug",
        )}
      >
        {post.title}
      </h3>
      <Byline date={post.publishedAt!} className="mt-3" />
    </Link>
  );
}

export function Byline({
  date,
  className,
}: {
  date: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 text-sm text-muted-foreground",
        className,
      )}
    >
      <Image
        src="/ryu.webp"
        alt=""
        width={24}
        height={24}
        className="size-6 rounded-full object-cover"
      />
      <span className="text-foreground/85">{site.name}</span>
      <time dateTime={date}>{formatShortDate(date)}</time>
    </p>
  );
}
