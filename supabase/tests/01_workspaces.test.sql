-- Fundaciones: workspace personal automático y aislamiento (FR-002, FR-003).
begin;
select plan(10);

select has_table('public', 'workspaces', 'existe la tabla workspaces');
select has_table('public', 'workspace_members', 'existe la tabla workspace_members');
select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.workspaces'::regclass, 'public.workspace_members'::regclass)),
  'RLS habilitado en workspaces y workspace_members'
);

-- Dos usuarios nuevos
insert into auth.users (id, email, aud, role)
values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'beto@example.com', 'authenticated', 'authenticated');

select is(
  (select count(*)::int from public.workspace_members
   where user_id = '11111111-1111-1111-1111-111111111111' and role = 'owner'),
  1,
  'al crear un usuario se crea su membresía owner'
);
select is(
  (select count(distinct workspace_id)::int from public.workspace_members
   where user_id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')),
  2,
  'se crea un workspace por usuario'
);

-- Como Ana
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select is((select count(*)::int from public.workspaces), 1, 'Ana ve solo su workspace');
select is(
  (select count(*)::int from public.workspace_members),
  1,
  'Ana ve solo su membresía'
);
select throws_ok(
  $$insert into public.workspaces (name) values ('intruso')$$,
  '42501',
  null,
  'un usuario no puede crear workspaces directamente'
);
select is(public.is_workspace_member((select id from public.workspaces limit 1)), true,
  'is_workspace_member es verdadero para su workspace');

-- Como anónimo
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok(
  $$select count(*) from public.workspaces$$,
  '42501',
  null,
  'anon no tiene acceso a workspaces'
);

select * from finish();
rollback;
