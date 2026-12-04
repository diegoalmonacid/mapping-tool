-- US1: integraciones, sus dos formatos (origen y destino) y los campos de cada formato.
-- Ver specs/001-integration-mapping/data-model.md

create type public.integration_status as enum ('draft', 'in_review', 'agreed');
create type public.format_side as enum ('source', 'target');
create type public.format_type as enum ('json', 'xml', 'csv', 'fixed_width', 'excel', 'other');
create type public.field_data_type as enum (
  'string', 'integer', 'decimal', 'date', 'datetime', 'boolean', 'object', 'array'
);

-- ── Tablas ────────────────────────────────────────────────────────────────

create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 150),
  client_name text not null check (char_length(client_name) between 1 and 150),
  description text check (char_length(description) <= 2000),
  status public.integration_status not null default 'draft',
  version integer not null default 1 check (version >= 1),
  status_changed_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index integrations_workspace_id_idx on public.integrations (workspace_id);
create index integrations_created_by_idx on public.integrations (created_by);

create table public.formats (
  id uuid primary key default gen_random_uuid(),
  integration_id uuid not null references public.integrations (id) on delete cascade,
  side public.format_side not null,
  system_name text not null check (char_length(system_name) between 1 and 150),
  format_type public.format_type not null default 'other',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (integration_id, side)
);

create table public.fields (
  id uuid primary key default gen_random_uuid(),
  format_id uuid not null references public.formats (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  path text not null check (char_length(path) between 1 and 500 and path = btrim(path)),
  data_type public.field_data_type not null default 'string',
  is_required boolean not null default false,
  max_length integer check (max_length is null or max_length > 0),
  pattern text check (char_length(pattern) <= 200),
  description text check (char_length(description) <= 2000),
  example text check (char_length(example) <= 500),
  position integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (format_id, path)
);

create index fields_format_id_position_idx on public.fields (format_id, position);

create trigger integrations_set_updated_at
  before update on public.integrations
  for each row execute function public.set_updated_at();
create trigger formats_set_updated_at
  before update on public.formats
  for each row execute function public.set_updated_at();
create trigger fields_set_updated_at
  before update on public.fields
  for each row execute function public.set_updated_at();

-- ── Helpers de acceso (security definer: evitan RLS anidado) ──────────────

create or replace function public.has_integration_access(p_integration_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.integrations i
    where i.id = p_integration_id
      and public.is_workspace_member(i.workspace_id)
  );
$$;

create or replace function public.has_format_access(p_format_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.formats f
    join public.integrations i on i.id = f.integration_id
    where f.id = p_format_id
      and public.is_workspace_member(i.workspace_id)
  );
$$;

revoke all on function public.has_integration_access(uuid) from public, anon;
revoke all on function public.has_format_access(uuid) from public, anon;
grant execute on function public.has_integration_access(uuid) to authenticated;
grant execute on function public.has_format_access(uuid) to authenticated;

-- ── Triggers de dominio ───────────────────────────────────────────────────

-- FR-007: toda integración nace con exactamente un formato de origen y uno de destino.
create or replace function public.create_integration_formats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.formats (integration_id, side, system_name)
  values (new.id, 'source', 'Origen'), (new.id, 'target', 'Destino');
  return null;
end;
$$;

revoke all on function public.create_integration_formats() from public, anon, authenticated;

create trigger integrations_create_formats
  after insert on public.integrations
  for each row execute function public.create_integration_formats();

-- Cambiar campos actualiza la fecha de modificación de la integración (listado, FR-006).
-- Se omite en cascadas (p. ej. al eliminar la integración).
create or replace function public.touch_integration_from_field()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if pg_trigger_depth() > 1 then
    return null;
  end if;
  update public.integrations i
  set updated_at = now()
  from public.formats f
  where f.id = coalesce(new.format_id, old.format_id)
    and i.id = f.integration_id;
  return null;
end;
$$;

revoke all on function public.touch_integration_from_field() from public, anon, authenticated;

create trigger fields_touch_integration
  after insert or update or delete on public.fields
  for each row execute function public.touch_integration_from_field();

-- ── RLS ───────────────────────────────────────────────────────────────────

alter table public.integrations enable row level security;
alter table public.formats enable row level security;
alter table public.fields enable row level security;

create policy "Miembros ven las integraciones de su workspace"
  on public.integrations for select to authenticated
  using ((select public.is_workspace_member(workspace_id)));
create policy "Miembros crean integraciones en su workspace"
  on public.integrations for insert to authenticated
  with check ((select public.is_workspace_member(workspace_id)));
create policy "Miembros editan las integraciones de su workspace"
  on public.integrations for update to authenticated
  using ((select public.is_workspace_member(workspace_id)))
  with check ((select public.is_workspace_member(workspace_id)));
create policy "Miembros eliminan las integraciones de su workspace"
  on public.integrations for delete to authenticated
  using ((select public.is_workspace_member(workspace_id)));

create policy "Miembros ven los formatos de sus integraciones"
  on public.formats for select to authenticated
  using ((select public.has_integration_access(integration_id)));
create policy "Miembros editan los formatos de sus integraciones"
  on public.formats for update to authenticated
  using ((select public.has_integration_access(integration_id)))
  with check ((select public.has_integration_access(integration_id)));

create policy "Miembros ven los campos de sus formatos"
  on public.fields for select to authenticated
  using ((select public.has_format_access(format_id)));
create policy "Miembros crean campos en sus formatos"
  on public.fields for insert to authenticated
  with check ((select public.has_format_access(format_id)));
create policy "Miembros editan los campos de sus formatos"
  on public.fields for update to authenticated
  using ((select public.has_format_access(format_id)))
  with check ((select public.has_format_access(format_id)));
create policy "Miembros eliminan los campos de sus formatos"
  on public.fields for delete to authenticated
  using ((select public.has_format_access(format_id)));

-- Privilegios: anon sin acceso; columnas de sistema no editables desde el cliente.
revoke all on public.integrations, public.formats, public.fields from anon;
revoke insert, update, delete, truncate on public.integrations, public.formats, public.fields
  from authenticated;

grant insert (id, workspace_id, name, client_name, description) on public.integrations
  to authenticated;
grant update (name, client_name, description) on public.integrations to authenticated;
grant delete on public.integrations to authenticated;

-- Los formatos los crea el trigger y se eliminan con la integración.
grant update (system_name, format_type) on public.formats to authenticated;

grant insert (id, format_id, name, path, data_type, is_required, max_length, pattern,
  description, example, position) on public.fields to authenticated;
grant update (name, path, data_type, is_required, max_length, pattern, description, example,
  position) on public.fields to authenticated;
grant delete on public.fields to authenticated;

-- ── Funciones de la aplicación (security invoker: aplican RLS) ────────────

-- Alta atómica: integración + sistemas de origen y destino (SA § createIntegration).
create or replace function public.create_integration(
  p_workspace_id uuid,
  p_name text,
  p_client_name text,
  p_description text default null,
  p_source_system text default 'Origen',
  p_source_format public.format_type default 'other',
  p_target_system text default 'Destino',
  p_target_format public.format_type default 'other'
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.integrations (workspace_id, name, client_name, description)
  values (p_workspace_id, p_name, p_client_name, p_description)
  returning id into v_id;

  update public.formats
  set system_name = case side when 'source' then p_source_system else p_target_system end,
      format_type = case side when 'source' then p_source_format else p_target_format end
  where integration_id = v_id;

  return v_id;
end;
$$;

-- Edición atómica de la integración y sus sistemas (SA § updateIntegration).
create or replace function public.update_integration(
  p_id uuid,
  p_name text,
  p_client_name text,
  p_description text default null,
  p_source_system text default 'Origen',
  p_source_format public.format_type default 'other',
  p_target_system text default 'Destino',
  p_target_format public.format_type default 'other'
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.integrations
  set name = p_name, client_name = p_client_name, description = p_description
  where id = p_id;

  if not found then
    raise exception 'Integración no encontrada' using errcode = 'P0002';
  end if;

  update public.formats
  set system_name = case side when 'source' then p_source_system else p_target_system end,
      format_type = case side when 'source' then p_source_format else p_target_format end
  where integration_id = p_id;
end;
$$;

-- Reordenar en una transacción; la lista debe contener exactamente los campos del formato.
create or replace function public.reorder_fields(p_format_id uuid, p_ordered_ids uuid[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.fields where format_id = p_format_id;

  if p_ordered_ids is null
    or cardinality(p_ordered_ids) <> v_count
    or (select count(distinct x) from unnest(p_ordered_ids) as x) <> v_count
    or exists (
      select 1 from unnest(p_ordered_ids) as x
      where not exists (
        select 1 from public.fields f where f.id = x and f.format_id = p_format_id
      )
    )
  then
    raise exception 'La lista no coincide con los campos del formato' using errcode = '22023';
  end if;

  update public.fields f
  set position = o.ord
  from unnest(p_ordered_ids) with ordinality as o (id, ord)
  where f.id = o.id and f.format_id = p_format_id;
end;
$$;

revoke all on function public.create_integration(uuid, text, text, text, text, public.format_type,
  text, public.format_type) from public, anon;
revoke all on function public.update_integration(uuid, text, text, text, text, public.format_type,
  text, public.format_type) from public, anon;
revoke all on function public.reorder_fields(uuid, uuid[]) from public, anon;
grant execute on function public.create_integration(uuid, text, text, text, text,
  public.format_type, text, public.format_type) to authenticated;
grant execute on function public.update_integration(uuid, text, text, text, text,
  public.format_type, text, public.format_type) to authenticated;
grant execute on function public.reorder_fields(uuid, uuid[]) to authenticated;
