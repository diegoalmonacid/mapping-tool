-- Test de humo de pgTAP: verifica que la base local responde.
-- Las features agregan aquí sus tests de RLS y esquema.
begin;
select plan(1);
select ok(true, 'la base de datos responde');
select * from finish();
rollback;
