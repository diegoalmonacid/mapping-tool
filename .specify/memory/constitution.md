# Mapping Tool Constitution

## Core Principles

### I. Especificación antes que código
Toda funcionalidad nueva nace como especificación de Spec Kit en `specs/NNN-nombre/`
(`spec.md` → `plan.md` → `tasks.md`) antes de escribir código de producción.

- La spec describe el QUÉ y el POR QUÉ (historias de usuario, criterios de aceptación),
  sin detalles de implementación; el plan describe el CÓMO.
- La spec y el plan de cada feature se aprueban por PR antes de iniciar la implementación.
- Cada historia de usuario tiene un issue de Jira (proyecto `MAP`) vinculado.
- Si la implementación obliga a cambiar el alcance, primero se actualiza la spec.

Razón: el producto crecerá con muchas funcionalidades; las specs son la memoria del
"por qué" y evitan construir lo que nadie acordó.

### II. Tests primero (NO NEGOCIABLE)
- Cada historia de usuario se entrega con tests automatizados que fallan antes de
  implementar y pasan después (Red → Green → Refactor).
- Lógica de dominio (validación de mapeos, generación de Excel, transformaciones):
  tests unitarios con Vitest.
- Acceso a datos y políticas RLS: tests de integración contra Supabase local.
- Flujos críticos de usuario (login, crear integración, mapear, exportar): tests e2e con Playwright.
- Un bug corregido incluye un test que lo reproduce.
- No se mergea código con tests rotos, deshabilitados u omitidos sin justificación en el PR.

Razón: los mapeos son acuerdos con clientes; un error en el Excel exportado es un error
contractual.

### III. Todo cambio pasa por Pull Request aprobado por el owner
- `main` está protegida: sin push directo, sin force-push, historial lineal (squash merge).
- Todo cambio (código, specs, infraestructura, esta constitución) entra por PR desde una rama
  `MAP-<n>-descripcion-corta` (o `chore/...`, `docs/...` cuando no hay issue).
- Solo el owner del repositorio (@diegoalmonacid) revisa y hace merge. Los agentes de IA
  abren PRs y NUNCA los mergean ni aprueban.
- El PR describe el cambio, enlaza el issue de Jira y la spec, y lista cómo se verificó.
- Commits con Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).

Razón: control humano explícito sobre lo que llega a producción.

### IV. Seguridad y aislamiento de datos por defecto
- Toda tabla de Supabase tiene RLS habilitado y políticas explícitas; los datos de un
  workspace solo son accesibles por sus miembros.
- Ningún secreto (service role key, tokens, contraseñas) se versiona ni se expone al cliente;
  `.env*` locales están en `.gitignore` y los secretos viven en GitHub/Vercel/Supabase.
- Toda entrada del usuario se valida en el servidor con esquemas Zod.
- Cambios de esquema de base de datos solo mediante migraciones versionadas en
  `supabase/migrations`, nunca editando producción a mano.

Razón: la herramienta guardará especificaciones de integración de clientes, que son
información sensible.

### V. Simplicidad y crecimiento incremental
- Se construye lo mínimo que satisface la spec vigente (YAGNI); la complejidad extra se
  justifica en el plan.
- La lógica de dominio vive en módulos puros (`src/lib/...`) independientes de la UI y de
  Supabase, para poder testearla y reutilizarla en futuras funcionalidades.
- Cada historia de usuario es entregable y demostrable de forma independiente.
- La UI es accesible (navegación por teclado, etiquetas, contraste) y en español.

Razón: la base debe soportar muchas funcionalidades futuras sin reescrituras.

## Stack y restricciones técnicas

- Frontend/backend: Next.js (App Router) con TypeScript en modo `strict`, Server Components
  y Server Actions; Tailwind CSS + shadcn/ui.
- Datos y autenticación: Supabase (Postgres, Auth, RLS). Tipos de base de datos generados
  con `supabase gen types`.
- Exportación a Excel: `exceljs`.
- Hosting: Vercel (preview por PR, producción desde `main`).
- Gestión del trabajo: Jira (proyecto `MAP`) integrado con GitHub.
- Dependencias nuevas se justifican en el PR; preferir librerías mantenidas y populares.

## Flujo de desarrollo y quality gates

1. Spec Kit: `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks`
   → `/speckit-analyze`; PR de la spec aprobado por el owner.
2. Jira: épica por feature, historia por user story; el issue pasa a "In Progress" al crear
   la rama y a "In Review" al abrir el PR.
3. Implementación con tests primero en una rama por historia.
4. CI (GitHub Actions) obligatorio y en verde para mergear: lint, typecheck, tests unitarios,
   build, tests de base de datos/RLS y tests e2e.
5. Preview de Vercel revisada por el owner.
6. Merge (squash) realizado solo por el owner; el deploy a producción y las migraciones se
   aplican automáticamente desde `main`.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica del proyecto. `CLAUDE.md` contiene
  la guía operativa para agentes y debe ser coherente con ella.
- Enmiendas: por PR que modifique este archivo, con justificación y aprobación del owner.
- Versionado semántico: MAJOR para eliminar o redefinir principios, MINOR para agregar
  principios o secciones, PATCH para aclaraciones.
- Cada revisión de PR verifica el cumplimiento de estos principios; las excepciones se
  documentan en el PR o en la sección de complejidad del plan.

**Version**: 1.0.0 | **Ratified**: 2026-12-04 | **Last Amended**: 2026-12-04
