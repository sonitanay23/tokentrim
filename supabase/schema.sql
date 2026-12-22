-- Run once in the Supabase SQL editor.
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) <= 254),
  company text check (char_length(company) <= 100),
  role text check (char_length(role) <= 100),
  spend_band text,
  kind text not null check (kind in ('report', 'price-alert')),
  wants_call boolean not null default false,
  report_token text not null check (char_length(report_token) <= 4000),
  current_monthly_usd numeric not null,
  monthly_saving_usd numeric not null
);

-- Row-level security on with no policies: only the server's secret key can read or write.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert on public.leads to service_role;
