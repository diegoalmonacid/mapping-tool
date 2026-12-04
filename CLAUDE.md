@AGENTS.md

# Mapping Tool — guía para agentes

App web para definir, acordar y exportar a Excel el mapeo de campos entre el formato de un
software y el formato de un cliente en una integración. Los principios no negociables están en
`.specify/memory/constitution.md`; esta guía es operativa y debe ser coherente con ella.

## Stack

Next.js 16 (App Router, TypeScript strict) · Tailwind 4 + shadcn/ui · Supabase (Postgres,
Auth, RLS) · Zod · exceljs · Vitest + Testing Library · Playwright · Vercel · Jira (`MAP`).

Next.js 16 tiene cambios grandes respecto de versiones anteriores: antes de escribir código de
Next, leer la guía relevante en `node_modules/next/dist/docs/`.

## Flujo de trabajo (obligatorio)

1. **Spec primero** con Spec Kit: `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` →
   `/speckit-tasks` → `/speckit-analyze`. La spec se aprueba por PR antes de implementar.
2. **Jira** (`diegoalmonacidv.atlassian.net`, proyecto `MAP`): épica por feature, historia por
   user story. Mover a "In Progress" al crear la rama y a "In Review" al abrir el PR.
3. **Rama** desde `main` actualizado: `MAP-<n>-descripcion-corta` (o `chore/…`, `docs/…`).
4. **Tests primero**; luego implementación. Commits Conventional Commits que incluyan la clave
   (`feat(MAP-12): …`).
5. **PR** con `gh pr create` usando la plantilla; enlazar Jira y spec.
6. **Nunca** hacer merge, aprobar PRs, push a `main`, force-push ni desactivar checks/hooks.
   Solo @diegoalmonacid mergea.

## Comandos

| Tarea                   | Comando                                                       |
| ----------------------- | ------------------------------------------------------------- |
| Desarrollo              | `npm run dev`                                                 |
| Lint / formato / tipos  | `npm run lint` · `npm run format:check` · `npm run typecheck` |
| Tests unitarios         | `npm test`                                                    |
| Tests e2e               | `npm run test:e2e`                                            |
| Supabase local (Docker) | `npm run db:start` · `npm run db:reset`                       |
| Tests de base (pgTAP)   | `npm run db:test`                                             |
| Regenerar tipos de BD   | `npm run db:types`                                            |

## Convenciones

- Lógica de dominio en `src/lib/<dominio>/` como funciones puras con tests al lado
  (`*.test.ts`). La UI no habla con Supabase directamente fuera de `src/lib/supabase/`.
- Cambios de esquema solo con migraciones (`npx supabase migration new <nombre>`), siempre con
  RLS y tests pgTAP en `supabase/tests/`. Después, `npm run db:types` y commitear
  `src/types/database.ts`.
- Validar entradas del servidor con Zod. Nunca exponer la service role key al cliente.
- UI en español y accesible.
