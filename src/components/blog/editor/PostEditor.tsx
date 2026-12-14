"use client";

import { blogPath } from "@/lib/blog/paths";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Post, PostInput } from "@/lib/blog/store";
import { slugify } from "@/lib/blog/format";
import { savePostAction, setStatusAction } from "@/app/blog/admin/actions";
import { Button } from "@/components/ui/button";
import DarkModeToggle from "@/components/DarkModeToggle";
import { StatusBadge } from "@/components/blog/admin/StatusBadge";
import { RichEditor } from "./RichEditor";
import { cn } from "@/lib/utils";

type Mode = "rich" | "markdown";

export function PostEditor({ post: initial }: { post: Post }) {
  const [post, setPost] = useState(initial);
  const [title, setTitle] = useState(initial.title);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [slug, setSlug] = useState(initial.slug);
  const [slugEdited, setSlugEdited] = useState(initial.title !== "");
  const [body, setBody] = useState(initial.bodyMd);
  const [mode, setMode] = useState<Mode>("rich");
  const [richKey, setRichKey] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();

  const touch =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setDirty(true);
    };

  const input = (): PostInput => ({ title, slug, excerpt, bodyMd: body });

  const save = useCallback(() => {
    start(async () => {
      try {
        const saved = await savePostAction(post.id, {
          title,
          slug,
          excerpt,
          bodyMd: body,
        });
        setPost(saved);
        setSlug(saved.slug);
        setDirty(false);
        toast.success("Saved");
      } catch {
        toast.error("Couldn't save. Check your connection and try again.");
      }
    });
  }, [post.id, title, slug, excerpt, body]);

  const changeStatus = (status: Post["status"]) =>
    start(async () => {
      try {
        const saved = await setStatusAction(post.id, input(), status);
        setPost(saved);
        setSlug(saved.slug);
        setDirty(false);
        toast.success(
          status === "published"
            ? post.status === "published"
              ? "Updated"
              : "Published"
            : "Moved to drafts",
        );
      } catch {
        toast.error("Couldn't update the post. Try again.");
      }
    });

  // Save with Cmd/Ctrl+S; warn before leaving with unsaved changes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [save, dirty]);

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    if (next === "rich") setRichKey((k) => k + 1); // re-parse the edited Markdown
    setMode(next);
  };

  const isPublished = post.status === "published";
  const slugChanged = isPublished && slug !== post.slug;

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-6">
          <Link
            href={blogPath("/admin")}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Posts
          </Link>
          <StatusBadge status={post.status} />
          <SaveState pending={pending} dirty={dirty} />

          <div className="ml-auto flex items-center gap-2">
            <ModeSwitch mode={mode} onChange={switchMode} />
            {isPublished && (
              <Button variant="ghost" size="icon" asChild>
                <a
                  href={blogPath(`/${post.slug}`)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View on blog"
                >
                  <ExternalLink />
                </a>
              </Button>
            )}
            <DarkModeToggle />
            {isPublished ? (
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => changeStatus("draft")}
              >
                Unpublish
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                disabled={pending || !dirty}
                onClick={save}
              >
                Save draft
              </Button>
            )}
            <Button
              size="sm"
              className="rounded-full bg-foreground px-4 text-background hover:bg-foreground/85"
              disabled={pending || !title.trim() || (isPublished && !dirty)}
              onClick={() => changeStatus("published")}
            >
              {isPublished ? "Update" : "Publish"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[44rem] px-6 pt-14 pb-40">
        <TitleInput
          value={title}
          onChange={(v) => {
            touch(setTitle)(v);
            if (!slugEdited && !isPublished) setSlug(slugify(v));
          }}
        />

        <textarea
          value={excerpt}
          onChange={(e) =>
            touch(setExcerpt)(e.target.value.replace(/\n/g, " "))
          }
          onKeyDown={(e) => focusNextOnEnter(e, "body")}
          id="summary"
          placeholder="Add a one-sentence summary"
          rows={1}
          aria-label="Summary"
          className="mt-4 field-sizing-content w-full resize-none bg-transparent text-xl leading-relaxed text-muted-foreground outline-none placeholder:text-muted-foreground/50"
        />

        <div className="mt-6 flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
          <label htmlFor="slug">blog.ryushinwells.com/</label>
          <input
            id="slug"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              touch(setSlug)(
                e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
              );
            }}
            onBlur={() => setSlug((s) => slugify(s))}
            spellCheck={false}
            className="min-w-0 flex-1 rounded-md bg-transparent px-1 py-0.5 font-mono text-foreground outline-none focus-visible:bg-accent"
          />
        </div>
        {slugChanged && (
          <p
            role="status"
            className="mt-2 text-sm text-amber-600 dark:text-amber-400"
          >
            Changing the address of a published post breaks links that point to
            the old one.
          </p>
        )}

        <div className="mt-10">
          {mode === "rich" ? (
            <RichEditor key={richKey} value={body} onChange={touch(setBody)} />
          ) : (
            <div>
              <div className="sticky top-14 z-30 -mx-2 border-b border-border/60 bg-background/85 px-2 py-3.5 text-xs text-muted-foreground backdrop-blur-xl">
                Markdown. GitHub-flavored: tables, checklists and fenced code
                work.
              </div>
              <textarea
                value={body}
                onChange={(e) => touch(setBody)(e.target.value)}
                spellCheck={false}
                aria-label="Post body in Markdown"
                placeholder="Start writing…"
                className="mt-8 field-sizing-content min-h-[50vh] w-full resize-none bg-transparent font-mono text-[0.9rem] leading-7 outline-none placeholder:text-muted-foreground/50"
              />
            </div>
          )}
        </div>
      </main>
    </>
  );
}

// Enter in the title or summary moves to the next field, like a document.
function focusNextOnEnter(e: React.KeyboardEvent, next: "summary" | "body") {
  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
  e.preventDefault();
  const el =
    next === "summary"
      ? document.getElementById("summary")
      : document.querySelector<HTMLElement>(
          ".ProseMirror, textarea[aria-label='Post body in Markdown']",
        );
  el?.focus();
}

function TitleInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!value) ref.current?.focus();
    // Focus only on first mount for new posts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
      onKeyDown={(e) => focusNextOnEnter(e, "summary")}
      placeholder="Title"
      rows={1}
      aria-label="Title"
      className="font-display field-sizing-content w-full resize-none bg-transparent text-5xl leading-[1.05] outline-none placeholder:text-muted-foreground/40 md:text-6xl"
    />
  );
}

function SaveState({ pending, dirty }: { pending: boolean; dirty: boolean }) {
  return (
    <span
      aria-live="polite"
      className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex"
    >
      {pending ? (
        <>
          <Loader2 className="size-3 animate-spin" /> Saving
        </>
      ) : dirty ? (
        "Unsaved changes"
      ) : (
        <>
          <Check className="size-3" /> Saved
        </>
      )}
    </span>
  );
}

function ModeSwitch({
  mode,
  onChange,
}: {
  mode: Mode;
  onChange: (m: Mode) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Editor mode"
      className="pill inline-flex rounded-full p-0.5 text-xs"
    >
      {(
        [
          ["rich", "Rich text"],
          ["markdown", "Markdown"],
        ] as const
      ).map(([m, label]) => (
        <button
          key={m}
          role="radio"
          aria-checked={mode === m}
          onClick={() => onChange(m)}
          className={cn(
            "rounded-full px-3 py-1 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            mode === m
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
