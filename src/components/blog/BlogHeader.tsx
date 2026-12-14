import { blogPath } from "@/lib/blog/paths";
import Link from "next/link";
import DarkModeToggle from "@/components/DarkModeToggle";
import { site } from "@/lib/site";

export function BlogHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <nav className="flex items-center gap-2 text-sm">
          <a
            href={site.url}
            className="font-semibold tracking-tight text-foreground transition-opacity hover:opacity-70"
          >
            {site.name}
          </a>
          <span aria-hidden className="text-border">
            /
          </span>
          <Link
            href={blogPath()}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Blog
          </Link>
        </nav>
        <DarkModeToggle />
      </div>
    </header>
  );
}

export function BlogFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex gap-5">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
