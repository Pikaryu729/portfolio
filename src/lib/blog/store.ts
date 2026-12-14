import { neon } from "@neondatabase/serverless";
import { slugify } from "./format";

export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PostInput = Pick<Post, "title" | "slug" | "excerpt" | "bodyMd">;

// Lazy so `next build` does not need DATABASE_URL.
let _sql: ReturnType<typeof neon> | null = null;
function db() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

type Row = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body_md: string;
  status: PostStatus;
  published_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

const iso = (d: Date | string) => new Date(d).toISOString();

function toPost(r: Row): Post {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMd: r.body_md,
    status: r.status,
    publishedAt: r.published_at ? iso(r.published_at) : null,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function rows(q: Promise<unknown>): Promise<Post[]> {
  return ((await q) as Row[]).map(toPost);
}

export async function listPublishedPosts(): Promise<Post[]> {
  if (!process.env.DATABASE_URL && process.env.VERCEL_ENV !== "production")
    return [];
  return rows(
    db()`select * from posts where status = 'published' order by published_at desc`,
  );
}

export async function listAllPosts(): Promise<Post[]> {
  return rows(db()`select * from posts order by updated_at desc`);
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  if (!process.env.DATABASE_URL && process.env.VERCEL_ENV !== "production")
    return null;
  const [p] = await rows(
    db()`select * from posts where slug = ${slug} and status = 'published'`,
  );
  return p ?? null;
}

export async function getPost(id: string): Promise<Post | null> {
  if (!UUID.test(id)) return null;
  const [p] = await rows(db()`select * from posts where id = ${id}`);
  return p ?? null;
}

/** First free slug among root, root-2, root-3, … ignoring the post itself. */
async function uniqueSlug(base: string, id: string | null): Promise<string> {
  const root = slugify(base) || "untitled";
  const taken = new Set(
    (
      (await db()`select slug from posts where (slug = ${root} or slug like ${root + "-%"}) and id is distinct from ${id}`) as {
        slug: string;
      }[]
    ).map((r) => r.slug),
  );
  let slug = root;
  for (let n = 2; taken.has(slug); n++) slug = `${root}-${n}`;
  return slug;
}

export async function createDraft(): Promise<Post> {
  const slug = await uniqueSlug("untitled", null);
  const [p] = await rows(
    db()`insert into posts (slug) values (${slug}) returning *`,
  );
  return p;
}

export async function updatePost(id: string, input: PostInput): Promise<Post> {
  const slug = await uniqueSlug(input.slug || input.title, id);
  const [p] = await rows(db()`
    update posts set
      title = ${input.title.trim()},
      excerpt = ${input.excerpt.trim()},
      body_md = ${input.bodyMd},
      slug = ${slug},
      updated_at = now()
    where id = ${id}
    returning *`);
  if (!p) throw new Error(`Post ${id} not found`);
  return p;
}

export async function setStatus(id: string, status: PostStatus): Promise<Post> {
  const [p] = await rows(db()`
    update posts set
      status = ${status},
      published_at = case when ${status} = 'published' then coalesce(published_at, now()) else published_at end,
      updated_at = now()
    where id = ${id}
    returning *`);
  if (!p) throw new Error(`Post ${id} not found`);
  return p;
}

export async function deletePost(id: string): Promise<void> {
  await db()`delete from posts where id = ${id}`;
}

// --- Login rate limiting --------------------------------------------------

export const LOGIN_LIMIT = { attempts: 5, windowMinutes: 15 };

export async function recentFailedLogins(ip: string): Promise<number> {
  const [r] = (await db()`
    select count(*)::int as n from login_attempts
    where ip = ${ip} and at > now() - make_interval(mins => ${LOGIN_LIMIT.windowMinutes})`) as {
    n: number;
  }[];
  return r.n;
}

export async function recordFailedLogin(ip: string): Promise<void> {
  await db()`delete from login_attempts where at < now() - interval '1 day'`;
  await db()`insert into login_attempts (ip) values (${ip})`;
}
