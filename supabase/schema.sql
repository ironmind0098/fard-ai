-- این کد را در بخش SQL Editor پنل Supabase اجرا کنید
create table if not exists public.leads (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new',
  notes text not null default '',
  full_name text not null,
  mobile text not null,
  social_or_whatsapp text,
  business_name text not null,
  industry text not null,
  city text not null,
  years_label text,
  team_label text,
  monthly_profit text,
  website_label text,
  website_url text,
  instagram_handle text,
  score integer not null default 0,
  score_badge text,
  archetype_title text,
  analysis_source text not null default 'local_fallback',
  phase1_headline text,
  top_challenges jsonb not null default '[]'::jsonb,
  top_goals jsonb not null default '[]'::jsonb
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

-- فعال‌سازی RLS برای امنیت (دسترسی کامل از طریق Service Role Key سمت سرور)
alter table public.leads enable row level security;
