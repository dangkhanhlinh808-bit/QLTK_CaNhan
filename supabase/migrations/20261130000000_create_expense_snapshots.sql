-- Create the expense snapshot table used for cloud synchronization
create table if not exists public.expense_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.expense_snapshots enable row level security;

create policy "Users can read their own expense snapshot"
  on public.expense_snapshots for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own expense snapshot"
  on public.expense_snapshots for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own expense snapshot"
  on public.expense_snapshots for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own expense snapshot"
  on public.expense_snapshots for delete to authenticated
  using ((select auth.uid()) = user_id);
