-- US1: integraciones, formatos y campos (FR-005, FR-007, FR-008; DM § Seguridad).
begin;
select plan(27);

select has_table('public', 'integrations', 'existe la tabla integrations');
select has_table('public', 'formats', 'existe la tabla formats');
select has_table('public', 'fields', 'existe la tabla fields');
select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.integrations'::regclass, 'public.formats'::regclass,
                 'public.fields'::regclass)),
  'RLS habilitado en integrations, formats y fields'
);
select has_function('public', 'reorder_fields', array['uuid', 'uuid[]'],
  'existe reorder_fields(format_id, ordered_ids)');
select has_function('public', 'create_integration',
  'existe create_integration');

insert into auth.users (id, email, aud, role)
values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'beto@example.com', 'authenticated', 'authenticated');

-- ── Como Ana ──────────────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

do $$
begin
  perform set_config('test.ana_ws',
    (select workspace_id::text from public.workspace_members limit 1), true);
end
$$;

insert into public.integrations (id, workspace_id, name, client_name)
values (
  'aaaaaaaa-0000-0000-0000-000000000001',
  (select workspace_id from public.workspace_members limit 1),
  'Pedidos ERP → WMS',
  'Cliente X'
);

select is(
  (select array_agg(side::text order by side) from public.formats
   where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  array['source', 'target'],
  'al crear una integración se crean sus formatos de origen y destino'
);
select is(
  (select status::text from public.integrations
   where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'draft',
  'una integración nueva queda en borrador'
);
select is(
  (select created_by from public.integrations
   where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'created_by toma el usuario actual'
);

-- create_integration: integración + sistemas de origen y destino en una sola llamada
select isnt(
  public.create_integration(
    (select workspace_id from public.workspace_members limit 1),
    'Facturas', 'Cliente Y', null, 'SAP', 'xml', 'Nuestro WMS', 'json'
  ),
  null,
  'create_integration devuelve el id'
);
select is(
  (select array_agg(f.system_name || ':' || f.format_type::text order by f.side)
   from public.formats f join public.integrations i on i.id = f.integration_id
   where i.name = 'Facturas'),
  array['SAP:xml', 'Nuestro WMS:json'],
  'create_integration guarda los sistemas y tipos de formato'
);

select throws_ok(
  $$insert into public.formats (integration_id, side, system_name)
    values ('aaaaaaaa-0000-0000-0000-000000000001', 'source', 'Otro')$$,
  '42501',
  null,
  'no se pueden agregar formatos a mano (siempre son exactamente dos)'
);
select throws_ok(
  $$update public.formats set side = 'target'
    where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  '42501',
  null,
  'no se puede cambiar el lado de un formato'
);

-- Campos
insert into public.fields (id, format_id, name, path, data_type, is_required, position)
select v.id, f.id, v.name, v.path, v.data_type::public.field_data_type, v.req, v.pos
from public.formats f,
  (values
    ('bbbbbbbb-0000-0000-0000-000000000001'::uuid, 'Id cliente', 'pedido.cliente.id', 'string', true, 1),
    ('bbbbbbbb-0000-0000-0000-000000000002'::uuid, 'Fecha', 'pedido.fecha', 'date', true, 2),
    ('bbbbbbbb-0000-0000-0000-000000000003'::uuid, 'Total', 'pedido.total', 'decimal', false, 3)
  ) as v (id, name, path, data_type, req, pos)
where f.integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and f.side = 'target';

select is(
  (select count(*)::int from public.fields f join public.formats fo on fo.id = f.format_id
   where fo.integration_id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  3,
  'Ana puede agregar campos a su formato'
);
select throws_ok(
  $$insert into public.fields (format_id, name, path, position)
    select id, 'Duplicado', 'pedido.cliente.id', 4 from public.formats
    where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'target'$$,
  '23505',
  null,
  'la ruta es única dentro del formato'
);
select lives_ok(
  $$insert into public.fields (format_id, name, path, position)
    select id, 'Misma ruta en origen', 'pedido.cliente.id', 1 from public.formats
    where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'source'$$,
  'la misma ruta puede existir en el otro formato'
);
select throws_ok(
  $$insert into public.fields (format_id, name, path, max_length, position)
    select id, 'Largo', 'pedido.largo', 0, 9 from public.formats
    where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'target'$$,
  '23514',
  null,
  'max_length debe ser mayor que 0'
);
select throws_ok(
  $$insert into public.fields (format_id, name, path, position)
    select id, 'Espacios', ' pedido.x', 9 from public.formats
    where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'target'$$,
  '23514',
  null,
  'la ruta no puede tener espacios al inicio o al final'
);
select throws_ok(
  $$insert into public.integrations (workspace_id, name, client_name)
    values ((select workspace_id from public.workspace_members limit 1), repeat('x', 151), 'C')$$,
  '23514',
  null,
  'el nombre de la integración tiene como máximo 150 caracteres'
);

-- Reordenar
select lives_ok(
  $$select public.reorder_fields(
      (select id from public.formats
       where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'target'),
      array['bbbbbbbb-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000001',
            'bbbbbbbb-0000-0000-0000-000000000002']::uuid[])$$,
  'reorder_fields acepta exactamente los ids del formato'
);
select is(
  (select array_agg(path order by position) from public.fields
   where id::text like 'bbbbbbbb-%'),
  array['pedido.total', 'pedido.cliente.id', 'pedido.fecha'],
  'reorder_fields reescribe las posiciones'
);
select throws_ok(
  $$select public.reorder_fields(
      (select id from public.formats
       where integration_id = 'aaaaaaaa-0000-0000-0000-000000000001' and side = 'target'),
      array['bbbbbbbb-0000-0000-0000-000000000003']::uuid[])$$,
  '22023',
  null,
  'reorder_fields rechaza una lista incompleta'
);

-- ── Como Beto ─────────────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is(
  (select count(*)::int from public.integrations) + (select count(*)::int from public.formats)
    + (select count(*)::int from public.fields),
  0,
  'Beto no ve integraciones, formatos ni campos de Ana'
);
select throws_ok(
  $$insert into public.integrations (workspace_id, name, client_name)
    values (current_setting('test.ana_ws')::uuid, 'Intrusa', 'C')$$,
  '42501',
  null,
  'Beto no puede crear integraciones en un workspace ajeno'
);
update public.integrations set name = 'Hackeada'
where id = 'aaaaaaaa-0000-0000-0000-000000000001';
delete from public.fields where id::text like 'bbbbbbbb-%';

-- ── Como Ana otra vez ─────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select is(
  (select name from public.integrations where id = 'aaaaaaaa-0000-0000-0000-000000000001')
    || ' / ' || (select count(*)::text from public.fields where id::text like 'bbbbbbbb-%'),
  'Pedidos ERP → WMS / 3',
  'los cambios de Beto sobre datos de Ana no tienen efecto'
);

delete from public.integrations where id = 'aaaaaaaa-0000-0000-0000-000000000001';
reset role;
select is(
  (select count(*)::int from public.fields where id::text like 'bbbbbbbb-%'),
  0,
  'eliminar la integración elimina sus formatos y campos'
);

-- ── Como anónimo ──────────────────────────────────────────────────────────
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok(
  $$select count(*) from public.integrations$$,
  '42501',
  null,
  'anon no tiene acceso a integrations'
);

select * from finish();
rollback;
