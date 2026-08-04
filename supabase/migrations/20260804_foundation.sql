-- Attune foundation: identity-adjacent data only. Do NOT add journal, check-in, or crisis data here without approved privacy/security/clinical design.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "users create own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create table if not exists public.consent_receipts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  consent_key text not null check (consent_key in ('terms_of_use','privacy_notice','product_updates')),
  granted boolean not null, policy_version text not null, recorded_at timestamptz not null default now(),
  unique(user_id, consent_key, policy_version)
);
alter table public.consent_receipts enable row level security;
create policy "users read own consent receipts" on public.consent_receipts for select using (auth.uid() = user_id);
create policy "users add own consent receipts" on public.consent_receipts for insert with check (auth.uid() = user_id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles(id) values(new.id) on conflict do nothing; return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
