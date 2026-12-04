-- Datos de desarrollo local (se cargan con `npm run db:reset`). Nunca se aplican en staging/prod.
-- Usuario demo: demo@example.com (entra pidiendo el magic link y abriéndolo desde Mailpit,
-- http://127.0.0.1:54324). El trigger on_auth_user_created le crea su workspace.
insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data,
  raw_user_meta_data, created_at, updated_at)
values (
  '00000000-0000-0000-0000-000000000000',
  'd0000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'demo@example.com',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(),
  now()
)
on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at,
  updated_at)
values (
  gen_random_uuid(),
  'd0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000001',
  'email',
  '{"sub":"d0000000-0000-0000-0000-000000000001","email":"demo@example.com"}',
  now(),
  now()
)
on conflict do nothing;
