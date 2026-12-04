# Mapping Tool

Herramienta web para gestionar el **acuerdo de mapeo de integraciones**: definir el formato de
origen (tu software) y el de destino (el cliente), mapear campo a campo con reglas de
transformación y exportar el mapeo acordado a Excel.

## Stack

Next.js · TypeScript · Tailwind + shadcn/ui · Supabase · Vercel · GitHub Actions · Jira ·
Spec Kit.

## Empezar

Requisitos: Node 22+, npm. Opcional: Docker Desktop para Supabase local.

```bash
npm install
cp .env.example .env.local   # completar valores
npm run dev
```

Supabase local: `npm run db:start` (requiere Docker) imprime la URL y las keys. Los emails de
login llegan a Mailpit (http://127.0.0.1:54324). `npm run db:reset` recarga migraciones y el seed
con el usuario `demo@example.com`.

## Calidad

```bash
npm run lint && npm run format:check && npm run typecheck
npm test            # unitarios (Vitest)
npm run test:e2e    # e2e (Playwright)
npm run db:test     # base de datos / RLS (pgTAP, requiere Supabase local)
```

## Flujo de desarrollo

Spec-driven development con [Spec Kit](https://github.com/github/spec-kit): cada feature tiene
su carpeta en `specs/` (spec, plan, tareas). El trabajo se sigue en Jira (proyecto `MAP`), cada
cambio entra por Pull Request a `main` con CI en verde y lo mergea el owner. Vercel publica una
preview por PR y producción desde `main`. Ver
[`.specify/memory/constitution.md`](.specify/memory/constitution.md) y [`CLAUDE.md`](CLAUDE.md).
