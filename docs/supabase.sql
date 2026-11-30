create table if not exists public.settle_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.settle_state enable row level security;
create policy "own row select" on public.settle_state for select using (auth.uid() = user_id);
create policy "own row insert" on public.settle_state for insert with check (auth.uid() = user_id);
create policy "own row update" on public.settle_state for update using (auth.uid() = user_id);
create policy "own row delete" on public.settle_state for delete using (auth.uid() = user_id);
