import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/blog/session";
import { blogPath } from "@/lib/blog/paths";

// BLOG_HOST (e.g. blog.ryushinwells.com) serves the /blog route tree at its root.
// Without it (local dev), the blog is served at /blog on any host.
const BLOG_HOST = process.env.BLOG_HOST;

export async function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const { pathname, search } = req.nextUrl;
  const onBlogHost = !!BLOG_HOST && host === BLOG_HOST;

  // The main domain sends old /blog links to the subdomain, so each post has one URL.
  if (
    BLOG_HOST &&
    !onBlogHost &&
    (pathname === "/blog" || pathname.startsWith("/blog/"))
  ) {
    return NextResponse.redirect(
      new URL(`https://${BLOG_HOST}${pathname.slice(5) || "/"}${search}`),
      308,
    );
  }

  const internal = onBlogHost
    ? `/blog${pathname === "/" ? "" : pathname}`
    : pathname;

  if (
    (internal === "/blog/admin" || internal.startsWith("/blog/admin/")) &&
    internal !== "/blog/admin/login"
  ) {
    const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
    if (!ok) {
      const login = new URL(blogPath("/admin/login"), req.url);
      if (onBlogHost) {
        login.host = BLOG_HOST;
        login.protocol =
          req.headers.get("x-forwarded-proto") === "http" ? "http:" : "https:";
      }
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  if (onBlogHost) {
    const url = req.nextUrl.clone();
    url.pathname = internal;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next internals and files with an extension (images, favicon, etc.).
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
