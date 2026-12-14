-- Blog schema. Safe to run repeatedly: npm run db:migrate

create table if not exists posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null default '',
  excerpt      text not null default '',
  body_md      text not null default '',
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);

create index if not exists posts_published_idx on posts (published_at desc) where status = 'published';

-- Failed admin logins, for rate limiting. Old rows are pruned on each login.
create table if not exists login_attempts (
  ip text        not null,
  at timestamptz not null default now()
);

create index if not exists login_attempts_ip_at_idx on login_attempts (ip, at);
