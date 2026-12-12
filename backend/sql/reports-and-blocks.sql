create table public.blocks (
  id_blocker uuid not null references public.users (id) on delete cascade,
  id_blocked uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (id_blocker, id_blocked),
  check (id_blocker <> id_blocked)
);

create index blocks_id_blocked_idx on public.blocks (id_blocked);

alter table public.blocks enable row level security;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.users (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  reason text not null
    check (reason in ('spam', 'harassment', 'nsfw', 'other')),
  status text not null default 'open'
    check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  check (reporter_id <> user_id)
);

-- One report per reporter and target; a profile report has no post_id.
create unique index reports_once_idx on public.reports (
  reporter_id,
  user_id,
  coalesce(post_id, '00000000-0000-0000-0000-000000000000'::uuid)
);

create index reports_open_idx on public.reports (created_at desc)
  where status = 'open';

alter table public.reports enable row level security;
