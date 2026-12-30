-- Distribuição multiplataforma: fila editorial e registo de grupos WhatsApp.
-- A publicação nas redes externas só será activada após configuração OAuth/API.

create table if not exists public.distribution_jobs (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  platform text not null check (platform in ('facebook', 'instagram', 'whatsapp', 'youtube', 'tiktok')),
  status text not null check (status in ('awaiting_connection', 'manual_required', 'queued', 'processing', 'published', 'failed', 'skipped')),
  content_version integer not null default 1 check (content_version > 0),
  payload jsonb not null default '{}'::jsonb,
  target_path text not null,
  provider_post_id text,
  attempts integer not null default 0 check (attempts >= 0),
  last_error text,
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (article_id, platform, content_version)
);

create index if not exists distribution_jobs_status_created_idx
  on public.distribution_jobs (status, created_at desc);
create index if not exists distribution_jobs_article_idx
  on public.distribution_jobs (article_id, created_at desc);

create table if not exists public.distribution_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  notes text,
  permission_confirmed boolean not null default false,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists distribution_groups_name_lower_uidx
  on public.distribution_groups (lower(name));

alter table public.distribution_jobs enable row level security;
alter table public.distribution_groups enable row level security;

revoke all on table public.distribution_jobs from anon, authenticated;
revoke all on table public.distribution_groups from anon, authenticated;

grant select on table public.distribution_jobs to authenticated;
grant select, insert, update, delete on table public.distribution_groups to authenticated;

create policy "Admins read distribution jobs"
  on public.distribution_jobs for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins manage distribution groups"
  on public.distribution_groups for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create or replace function private.enqueue_distribution_jobs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_path text;
  v_payload jsonb;
begin
  if new.status <> 'published' then
    return new;
  end if;

  if tg_op = 'UPDATE' and old.status = 'published' then
    return new;
  end if;

  if new.published_at is null or new.published_at > now() then
    return new;
  end if;

  v_target_path := '/noticias/' || new.slug;
  v_payload := jsonb_build_object(
    'title', new.title,
    'excerpt', coalesce(new.excerpt, ''),
    'image_url', new.image_url,
    'author_name', coalesce(new.author_name, 'Redacção Rádio Relato')
  );

  insert into public.distribution_jobs (article_id, platform, status, payload, target_path)
  values
    (new.id, 'facebook', 'awaiting_connection', v_payload, v_target_path),
    (new.id, 'instagram',
      case when nullif(trim(coalesce(new.image_url, '')), '') is null then 'skipped' else 'awaiting_connection' end,
      v_payload, v_target_path),
    (new.id, 'whatsapp', 'manual_required', v_payload, v_target_path),
    (new.id, 'youtube', 'skipped', v_payload || jsonb_build_object('reason', 'video_required'), v_target_path)
  on conflict (article_id, platform, content_version) do nothing;

  return new;
end;
$$;

revoke all on function private.enqueue_distribution_jobs() from public, anon, authenticated;

drop trigger if exists articles_enqueue_distribution on public.articles;
create trigger articles_enqueue_distribution
  after insert or update of status, published_at
  on public.articles
  for each row
  execute function private.enqueue_distribution_jobs();
