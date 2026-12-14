"use client";

import { useRef, useState } from "react";
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { TableKit } from "@tiptap/extension-table";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Table,
  Undo2,
  Rows3,
  Columns3,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { uploadImageAction } from "@/app/blog/admin/actions";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/blog/images";

type Props = { value: string; onChange: (markdown: string) => void };

export function RichEditor({ value, onChange }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true },
      }),
      Markdown,
      TableKit.configure({ table: { resizable: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Image,
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: value,
    contentType: "markdown",
    editorProps: { attributes: { class: "prose-blog" } },
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
  });

  return (
    <>
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} className="pt-8" />
    </>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      p: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      task: e.isActive("taskList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const c = () => editor.chain().focus();

  const insertImage = async (file: File) => {
    if (!IMAGE_TYPES[file.type])
      return toast.error("Use a PNG, JPEG, WebP, GIF or AVIF image.");
    if (file.size > MAX_IMAGE_BYTES)
      return toast.error("Images must be 4 MB or smaller.");
    const form = new FormData();
    form.set("file", file);
    const id = toast.loading("Uploading image…");
    try {
      const res = await uploadImageAction(form);
      if ("error" in res) return toast.error(res.error, { id });
      c()
        .setImage({ src: res.url, alt: file.name.replace(/\.[^.]+$/, "") })
        .run();
      toast.success("Image uploaded", { id });
    } catch {
      toast.error("Couldn't upload the image. Try again.", { id });
    }
  };

  return (
    <div className="sticky top-14 z-30 -mx-2 border-b border-border/60 bg-background/85 py-2 backdrop-blur-xl">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex flex-wrap items-center gap-0.5"
      >
        <Btn
          label="Text"
          active={s.p && !s.task && !s.bullet && !s.ordered}
          onClick={() => c().setParagraph().run()}
          icon={Pilcrow}
        />
        <Btn
          label="Heading"
          active={s.h2}
          onClick={() => c().toggleHeading({ level: 2 }).run()}
          icon={Heading2}
        />
        <Btn
          label="Subheading"
          active={s.h3}
          onClick={() => c().toggleHeading({ level: 3 }).run()}
          icon={Heading3}
        />
        <Sep />
        <Btn
          label="Bold"
          kbd="⌘B"
          active={s.bold}
          onClick={() => c().toggleBold().run()}
          icon={Bold}
        />
        <Btn
          label="Italic"
          kbd="⌘I"
          active={s.italic}
          onClick={() => c().toggleItalic().run()}
          icon={Italic}
        />
        <Btn
          label="Strikethrough"
          active={s.strike}
          onClick={() => c().toggleStrike().run()}
          icon={Strikethrough}
        />
        <Btn
          label="Inline code"
          active={s.code}
          onClick={() => c().toggleCode().run()}
          icon={Code}
        />
        <Btn
          label="Link"
          active={s.link || linkOpen}
          onClick={() => setLinkOpen((o) => !o)}
          icon={Link2}
        />
        <Sep />
        <Btn
          label="Bulleted list"
          active={s.bullet}
          onClick={() => c().toggleBulletList().run()}
          icon={List}
        />
        <Btn
          label="Numbered list"
          active={s.ordered}
          onClick={() => c().toggleOrderedList().run()}
          icon={ListOrdered}
        />
        <Btn
          label="Checklist"
          active={s.task}
          onClick={() => c().toggleTaskList().run()}
          icon={ListChecks}
        />
        <Sep />
        <Btn
          label="Quote"
          active={s.quote}
          onClick={() => c().toggleBlockquote().run()}
          icon={Quote}
        />
        <Btn
          label="Code block"
          active={s.codeBlock}
          onClick={() => c().toggleCodeBlock().run()}
          icon={SquareCode}
        />
        <Btn
          label="Divider"
          onClick={() => c().setHorizontalRule().run()}
          icon={Minus}
        />
        <Btn
          label="Image"
          onClick={() => fileInput.current?.click()}
          icon={ImageIcon}
        />
        <Btn
          label="Table"
          active={s.table}
          onClick={() =>
            c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          icon={Table}
        />
        {s.table && (
          <>
            <Btn
              label="Add row"
              onClick={() => c().addRowAfter().run()}
              icon={Rows3}
            />
            <Btn
              label="Add column"
              onClick={() => c().addColumnAfter().run()}
              icon={Columns3}
            />
            <Btn
              label="Delete table"
              onClick={() => c().deleteTable().run()}
              icon={Trash2}
            />
          </>
        )}
        <div className="ml-auto flex">
          <Btn
            label="Undo"
            kbd="⌘Z"
            disabled={!s.canUndo}
            onClick={() => c().undo().run()}
            icon={Undo2}
          />
          <Btn
            label="Redo"
            kbd="⇧⌘Z"
            disabled={!s.canRedo}
            onClick={() => c().redo().run()}
            icon={Redo2}
          />
        </div>
      </div>

      {linkOpen && (
        <LinkInput
          initial={editor.getAttributes("link").href ?? ""}
          onDone={(href) => {
            setLinkOpen(false);
            if (href === null) return;
            if (href === "") c().extendMarkRange("link").unsetLink().run();
            else c().extendMarkRange("link").setLink({ href }).run();
          }}
        />
      )}

      <input
        ref={fileInput}
        type="file"
        accept={Object.keys(IMAGE_TYPES).join(",")}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) insertImage(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function LinkInput({
  initial,
  onDone,
}: {
  initial: string;
  onDone: (href: string | null) => void;
}) {
  const [href, setHref] = useState(initial);
  return (
    <form
      className="mt-2 flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onDone(href.trim());
      }}
    >
      <input
        autoFocus
        type="url"
        value={href}
        onChange={(e) => setHref(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onDone(null)}
        placeholder="https://example.com"
        aria-label="Link URL"
        className="h-8 flex-1 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      />
      <button
        type="submit"
        className="h-8 rounded-md bg-foreground px-3 text-sm font-medium text-background"
      >
        {href.trim() ? "Apply link" : "Remove link"}
      </button>
    </form>
  );
}

function Btn({
  label,
  kbd,
  icon: Icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  kbd?: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={kbd ? `${label} (${kbd})` : label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-md text-muted-foreground transition-colors outline-none",
        "hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-30",
        active && "bg-accent text-foreground",
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}

function Sep() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border" />;
}
