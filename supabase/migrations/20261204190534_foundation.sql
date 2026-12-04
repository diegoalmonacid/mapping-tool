-- Fundaciones: workspaces, membresías, alta automática y helpers de RLS.
-- Ver specs/001-integration-mapping/data-model.md

create type public.workspace_role as enum ('owner', 'member');

-- Trigger común para updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.workspace_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_id_idx on public.workspace_members (user_id);

-- ¿El usuario actual pertenece al workspace? security definer evita recursión de RLS.
create or replace function public.is_workspace_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members m
    where m.workspace_id = ws
      and m.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_workspace_member(uuid) from public, anon;
grant execute on function public.is_workspace_member(uuid) to authenticated;

-- Alta automática: workspace personal + membresía owner (FR-002)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace_id uuid;
begin
  insert into public.workspaces (name)
  values ('Mi espacio')
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, new.id, 'owner');

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS (FR-003): solo lectura para miembros; altas solo vía handle_new_user
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

create policy "Miembros ven su workspace"
  on public.workspaces for select
  to authenticated
  using ((select public.is_workspace_member(id)));

create policy "Miembros ven las membresías de su workspace"
  on public.workspace_members for select
  to authenticated
  using ((select public.is_workspace_member(workspace_id)));

revoke all on public.workspaces, public.workspace_members from anon;
revoke insert, update, delete, truncate on public.workspaces, public.workspace_members
  from authenticated;
