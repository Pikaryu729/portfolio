import type { PostStatus } from "@/lib/blog/store";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 px-2.5 py-0.5 text-xs font-medium">
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "published" ? "bg-emerald-500" : "bg-amber-500",
        )}
      />
      {status === "published" ? "Published" : "Draft"}
    </span>
  );
}
