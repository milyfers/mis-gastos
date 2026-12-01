-- Run this in Supabase Dashboard > SQL Editor > New snippet.
-- It is safe to use in the same Supabase project as other apps (it only creates `expenses`).
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  category text not null default 'otros',
  note text,
  spent_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists expenses_user_date_idx on public.expenses (user_id, spent_on desc);

alter table public.expenses enable row level security;

-- Each user can only see and change their own expenses.
create policy "Users read own expenses" on public.expenses
  for select using (auth.uid() = user_id);
create policy "Users insert own expenses" on public.expenses
  for insert with check (auth.uid() = user_id);
create policy "Users delete own expenses" on public.expenses
  for delete using (auth.uid() = user_id);
create policy "Users update own expenses" on public.expenses
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
