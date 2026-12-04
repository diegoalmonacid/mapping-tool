---
description: "Task list for feature 001 — Mapeo de integraciones con exportación a Excel"
---

# Tasks: Mapeo de integraciones con exportación a Excel

**Input**: Design documents from `/specs/001-integration-mapping/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: OBLIGATORIOS (constitución, principio II). En cada fase los tests se escriben primero
y deben fallar antes de implementar.

**Organization**: tareas agrupadas por historia; cada fase = un PR (ver plan.md § Delivery plan).
Referencias `DM:` apuntan a `data-model.md` (`Entidad.campo`), `SA:` a
`contracts/server-actions.md`, `XL:` a `contracts/export-xlsx.md`, `RT:` a `contracts/routes.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede ejecutarse en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia a la que pertenece (US1…US5)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: dependencias y configuración que faltan sobre el bootstrap

- [x] T001 Instalar `exceljs`, `@tanstack/react-table` y componentes shadcn/ui necesarios (input, label, textarea, select, dialog, alert-dialog, table, badge, command, popover, tabs, sonner, skeleton, dropdown-menu) en `package.json` y `src/components/ui/`
- [x] T002 [P] Crear `src/lib/env.ts` que valide con Zod `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y actualizar `.env.example`
- [x] T003 [P] Configurar `supabase/config.jsonc`: `site_url` y `additional_redirect_urls` para `http://localhost:3000/auth/confirm`, plantilla de magic link con `token_hash` en `supabase/templates/magic_link.html`
- [x] T004 [P] Agregar job e2e con Supabase local en `.github/workflows/ci.yml` (`supabase start`, exportar URL/keys a env, `npm run build`, `npm run test:e2e`) y helper de Mailpit en `tests/e2e/support/mailpit.ts`

---

## Phase 2: Foundational (Blocking Prerequisites) — PR 1

**Purpose**: base de datos común, sesión y layout autenticado (FR-001–FR-004)

**⚠️ CRITICAL**: ninguna historia puede empezar hasta completar esta fase

### Tests (escribir primero)

- [x] T005 [P] Test pgTAP en `supabase/tests/01_workspaces.test.sql`: al crear un usuario se crea un workspace y membresía `owner` (DM: `workspaces.name`, `workspace_members.role`); un usuario no ve workspaces ajenos; `anon` no ve nada
- [x] T006 [P] Test e2e en `tests/e2e/auth.spec.ts`: sin sesión `/integrations` redirige a `/login`; pedir magic link, abrirlo desde Mailpit, aterrizar en `/integrations`; cerrar sesión
- [x] T007 [P] Tests unitarios de `src/lib/validation/auth.test.ts` (email válido/inválido)

### Implementación

- [x] T008 Migración `supabase/migrations/<ts>_foundation.sql`: enum `workspace_role`, tablas `workspaces` y `workspace_members` (DM: `workspaces.*`, `workspace_members.*`), trigger genérico `set_updated_at()`, función `is_workspace_member(ws)` security definer, función/trigger `handle_new_user()` + `on_auth_user_created`, RLS y políticas de select
- [x] T009 Regenerar `src/types/database.ts` con `npm run db:types`
- [x] T010 [P] Clientes Supabase en `src/lib/supabase/server.ts` (cookies de `next/headers`), `src/lib/supabase/client.ts` (navegador) y `src/lib/supabase/proxy.ts` (`updateSession`)
- [x] T011 `src/proxy.ts`: exporta `proxy` que llama a `updateSession`, redirige a `/login` sin sesión en rutas protegidas (RT) y `config.matcher` que excluye estáticos
- [x] T012 [P] `src/lib/auth/require-user.ts`: obtiene el usuario con `auth.getUser()` o redirige a `/login`; variante para Route Handlers que devuelve 401
- [x] T013 [P] `src/lib/actions/result.ts` con tipo `ActionResult` y helpers (`ok`, `fail`, `fromZodError`, mapeo de errores de Postgres/RLS a "No encontrado") según SA
- [x] T014 Login: `src/lib/validation/auth.ts`, `src/app/login/actions.ts` (`requestMagicLink`, `signOut` — SA § Auth) y `src/app/login/page.tsx` con estado "revisa tu correo"
- [x] T015 `src/app/auth/confirm/route.ts`: soporta `token_hash`+`type` (`verifyOtp`) y `code` (`exchangeCodeForSession`), redirige a `/integrations` o a `/login?error=…`
- [x] T016 Layout autenticado `src/app/(app)/layout.tsx` con header (nombre del producto, email del usuario dentro de `<Suspense>`, botón salir) y `src/app/page.tsx` que redirige según sesión
- [x] T017 `src/app/(app)/integrations/page.tsx` provisional (estado vacío) para que el login tenga destino
- [x] T018 `supabase/seed.sql` con usuario demo local (solo desarrollo) y documentar en `README.md`

**Checkpoint**: login/logout funcionan local y en CI; RLS base probado

---

## Phase 3: User Story 1 - Registrar una integración y sus dos formatos (Priority: P1) 🎯 MVP — PR 2

**Goal**: crear/editar/eliminar integraciones con sus formatos de origen y destino y cargar campos

**Independent Test**: crear integración, cargar 5 campos por lado, cerrar sesión, volver y ver todo igual (spec US1)

### Tests (escribir primero)

- [x] T019 [P] [US1] Test pgTAP `supabase/tests/02_integrations_fields.test.sql`: aislamiento entre dos usuarios en `integrations`, `formats`, `fields`; al insertar integración se crean 2 formatos; `unique (format_id, path)`; `unique (integration_id, side)`; checks de longitudes y `fields.max_length > 0`
- [x] T020 [P] [US1] Tests unitarios Zod en `src/lib/validation/integration.test.ts` y `src/lib/validation/field.test.ts`
- [x] T021 [P] [US1] Test e2e `tests/e2e/integrations.spec.ts`: crear integración, verla en listado como Borrador, buscar por cliente, editar, eliminar con confirmación de nombre
- [x] T022 [P] [US1] Test e2e `tests/e2e/fields.spec.ts`: agregar, editar, reordenar y eliminar campos; ruta duplicada muestra error; persistencia tras recargar; acceso a integración ajena → no encontrada

### Implementación

- [x] T023 [US1] Migración `supabase/migrations/<ts>_integrations_formats_fields.sql`: enums `integration_status`, `format_side`, `format_type`, `field_data_type`; tablas `integrations` (DM: `integrations.name`, `integrations.client_name`, `integrations.description`, `integrations.status`, `integrations.version`, `integrations.status_changed_at`), `formats` (DM: `formats.side`, `formats.system_name`, `formats.format_type`), `fields` (DM: `fields.name`, `fields.path`, `fields.data_type`, `fields.is_required`, `fields.max_length`, `fields.pattern`, `fields.description`, `fields.example`, `fields.position`); trigger que crea los dos formatos; función `reorder_fields`; índices y RLS según DM § Seguridad
- [x] T024 [US1] Regenerar `src/types/database.ts`
- [x] T025 [P] [US1] Tipos y etiquetas de dominio en `src/lib/domain/types.ts` y `src/lib/domain/labels.ts` (enums en español)
- [x] T026 [P] [US1] Esquemas Zod en `src/lib/validation/integration.ts` y `src/lib/validation/field.ts` alineados a DM (límites de `integrations.*`, `formats.*`, `fields.*`)
- [x] T027 [US1] Consultas server-side en `src/lib/data/integrations.ts` (listar con búsqueda, obtener detalle con formatos) y `src/lib/data/fields.ts`
- [x] T028 [US1] Server Actions de integraciones en `src/app/(app)/integrations/actions.ts`: `createIntegration`, `updateIntegration`, `deleteIntegration` (SA § Integraciones)
- [x] T029 [US1] Server Actions de campos en `src/app/(app)/integrations/[id]/formats/actions.ts`: `createField`, `updateField`, `deleteField` (sin advertencia de mapeos aún), `reorderFields` (SA § Campos)
- [x] T030 [P] [US1] Listado `src/app/(app)/integrations/page.tsx` con búsqueda, estado, versión, fecha (FR-006; pendientes se suman en US2) y componentes en `src/components/integrations/`
- [x] T031 [P] [US1] Formulario de alta/edición `src/components/integrations/integration-form.tsx` y página `src/app/(app)/integrations/new/page.tsx`
- [x] T032 [US1] Detalle `src/app/(app)/integrations/[id]/page.tsx` con resumen, navegación a formatos y eliminar (diálogo de confirmación por nombre)
- [x] T033 [US1] Editor de campos `src/app/(app)/integrations/[id]/formats/[side]/page.tsx` + `src/components/fields/field-table.tsx`, `field-form-dialog.tsx` con reordenar (subir/bajar accesible por teclado)

**Checkpoint**: US1 funcional y demostrable de forma independiente

---

## Phase 4: User Story 2 - Mapear campos de destino a origen con reglas (Priority: P1) — PR 3

**Goal**: editor de mapeo con multi-origen, constantes, "no aplica", pendientes y advertencias

**Independent Test**: mapear todos los obligatorios, el contador llega a 0 y persiste al recargar (spec US2)

### Tests (escribir primero)

- [ ] T034 [P] [US2] Tests unitarios `src/lib/mapping/status.test.ts`: estado de fila y conteo de pendientes (DM § Reglas derivadas)
- [ ] T035 [P] [US2] Tests unitarios `src/lib/mapping/warnings.test.ts`: tipos incompatibles con compatibilidades y `max_length` (FR-014)
- [ ] T036 [P] [US2] Tests unitarios `src/lib/mapping/summary.test.ts`: campos de origen sin uso (FR-016)
- [ ] T037 [P] [US2] Test pgTAP `supabase/tests/03_mappings.test.sql`: `field_mappings.target_field_id` debe ser de formato `target` de la misma integración; `field_mapping_sources.source_field_id` de formato `source`; unicidad por destino; RLS entre usuarios; borrar campo de origen elimina su fila de origen
- [ ] T038 [P] [US2] Test e2e `tests/e2e/mapping.spec.ts`: mapear con dos orígenes ordenados, constante, no aplica; filtro de pendientes; advertencia de tipos; eliminar campo de origen usado muestra mapeos afectados

### Implementación

- [ ] T039 [US2] Migración `supabase/migrations/<ts>_field_mappings.sql`: tablas `field_mappings` (DM: `field_mappings.target_field_id`, `field_mappings.is_constant`, `field_mappings.constant_value`, `field_mappings.transform_rule`, `field_mappings.default_value`, `field_mappings.notes`, `field_mappings.is_not_applicable`) y `field_mapping_sources` (DM: `field_mapping_sources.source_field_id`, `field_mapping_sources.position`), triggers de coherencia, índices y RLS
- [ ] T040 [US2] Regenerar `src/types/database.ts`
- [ ] T041 [P] [US2] Implementar `src/lib/mapping/status.ts`, `src/lib/mapping/warnings.ts`, `src/lib/mapping/summary.ts`
- [ ] T042 [P] [US2] Esquema Zod `src/lib/validation/mapping.ts` (DM: `field_mappings.*`; `constant_value` requerido si `is_constant`)
- [ ] T043 [US2] `src/lib/data/mappings.ts`: carga del editor (campos destino + mapeos + orígenes) en una consulta por tabla
- [ ] T044 [US2] Server Action `saveMapping` en `src/app/(app)/integrations/[id]/mapping/actions.ts` (upsert + reemplazo de orígenes, devuelve `rowStatus` y `warnings` — SA § Mapeo)
- [ ] T045 [US2] Extender `deleteField` con detección de mapeos afectados y `confirm` (FR-009, SA § Campos)
- [ ] T046 [US2] Editor `src/app/(app)/integrations/[id]/mapping/page.tsx` + `src/components/mapping/mapping-table.tsx` (TanStack Table), `source-multiselect.tsx` (combobox multi-selección ordenable), `mapping-row-editor.tsx` con autoguardado optimista e indicador "Guardado/Error" (FR-015)
- [ ] T047 [US2] Contador y filtro de pendientes, panel de orígenes sin uso y badges de advertencia en `src/components/mapping/`
- [ ] T048 [US2] Mostrar pendientes en el listado y detalle de integraciones (FR-006) usando `src/lib/mapping/summary.ts`

**Checkpoint**: US1 + US2 = MVP de mapeo usable

---

## Phase 5: User Story 3 - Exportar el mapeo acordado a Excel (Priority: P1) — PR 4

**Goal**: descarga `.xlsx` con 4 hojas según XL

**Independent Test**: exportar y abrir en Excel/Sheets con toda la información (spec US3)

### Tests (escribir primero)

- [ ] T049 [P] [US3] Tests unitarios `src/lib/export/build-workbook.test.ts`: hojas, encabezados, orden de filas, multi-origen en una celda, resaltado de pendientes, acentos/ñ/saltos de línea, resumen con totales (XL § Libro)
- [ ] T050 [P] [US3] Tests unitarios `src/lib/export/filename.test.ts`: slug, versión, fecha, `filename*` UTF-8 (FR-019)
- [ ] T051 [P] [US3] Test e2e `tests/e2e/export.spec.ts`: descarga, nombre de archivo y contenido de la hoja "Mapeo" leído con `exceljs`; 404 para integración ajena

### Implementación

- [ ] T052 [P] [US3] `src/lib/export/build-workbook.ts` (`buildMappingWorkbook(snapshot)` puro) y `src/lib/export/filename.ts`
- [ ] T053 [US3] `src/lib/data/export-snapshot.ts`: arma el snapshot (integración, formatos, campos, mapeos, orígenes)
- [ ] T054 [US3] Route Handler `src/app/(app)/integrations/[id]/export/route.ts` (401/404/200, headers XL § Endpoint, runtime Node)
- [ ] T055 [US3] Botón "Exportar a Excel" en detalle y editor de mapeo (`src/components/integrations/export-button.tsx`)

**Checkpoint**: entregable Excel disponible; MVP completo (US1–US3)

---

## Phase 6: User Story 4 - Estado del acuerdo (Priority: P2) — PR 5

**Goal**: estados Borrador/En revisión/Acordado, solo lectura y reapertura versionada

**Independent Test**: acordar, comprobar solo lectura, reabrir → Borrador v2 (spec US4)

### Tests (escribir primero)

- [ ] T056 [P] [US4] Test pgTAP `supabase/tests/04_status.test.sql`: transiciones válidas/ inválidas (DM § Transiciones), `integrations.status_changed_at` se actualiza, escritura rechazada en `formats`/`fields`/`field_mappings`/`field_mapping_sources` con `agreed`, `reopen_integration` incrementa `integrations.version`
- [ ] T057 [P] [US4] Test e2e `tests/e2e/status.spec.ts`: flujo de estados, confirmación con pendientes, controles deshabilitados en Acordado, reabrir

### Implementación

- [ ] T058 [US4] Migración `supabase/migrations/<ts>_integration_status.sql`: trigger `enforce_integration_status_transition`, función `is_integration_editable`, función `reopen_integration`, políticas de solo lectura
- [ ] T059 [US4] Regenerar `src/types/database.ts`
- [ ] T060 [US4] Server Actions `changeIntegrationStatus` y `reopenIntegration` en `src/app/(app)/integrations/actions.ts` (SA § Integraciones) y mapeo del error de solo lectura en `src/lib/actions/result.ts`
- [ ] T061 [US4] UI: selector de estado con confirmación de pendientes y botón "Reabrir" en `src/components/integrations/status-control.tsx`; modo solo lectura en editores de campos y mapeo
- [ ] T062 [US4] Mostrar estado y versión en listado, detalle y hoja "Resumen" del Excel

**Checkpoint**: trazabilidad del acuerdo

---

## Phase 7: User Story 5 - Carga rápida pegando desde una planilla (Priority: P3) — PR 6

**Goal**: crear muchos campos pegando filas tabuladas con vista previa

**Independent Test**: pegar 30 filas y crear 30 campos; filas inválidas bloquean la confirmación (spec US5)

### Tests (escribir primero)

- [ ] T063 [P] [US5] Tests unitarios `src/lib/fields/parse-pasted.test.ts`: TSV con/sin encabezado, sinónimos de tipo (es/en), obligatorio sí/no/x/true, rutas duplicadas dentro del pegado y contra existentes, límites de DM (`fields.*`), máximo 500 filas
- [ ] T064 [P] [US5] Test e2e `tests/e2e/paste-fields.spec.ts`: pegar filas, ver errores en vista previa, corregir, confirmar

### Implementación

- [ ] T065 [US5] `src/lib/fields/parse-pasted.ts`
- [ ] T066 [US5] Server Actions `previewPastedFields` y `createFieldsBulk` en `src/app/(app)/integrations/[id]/formats/actions.ts` (inserción única, todo o nada — SA § Campos)
- [ ] T067 [US5] Diálogo `src/components/fields/paste-fields-dialog.tsx` con textarea, vista previa y errores por fila

**Checkpoint**: todas las historias completas

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T068 [P] Prueba de rendimiento con 500 campos por lado (seed en `supabase/seed.sql`) midiendo editor y exportación contra SC-004; virtualizar tabla si no cumple
- [ ] T069 [P] Revisión de accesibilidad (teclado, labels, contraste) con `@axe-core/playwright` en `tests/e2e/a11y.spec.ts`
- [ ] T070 [P] Revisar los advisors de seguridad y rendimiento de Supabase (staging) y corregir hallazgos en una migración nueva
- [ ] T071 Actualizar `README.md` y `CLAUDE.md` con la arquitectura final y ejecutar la validación de `quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2)** → historias.
- **US1 (Phase 3)**: depende de Foundational.
- **US2 (Phase 4)**: depende de US1 (necesita campos).
- **US3 (Phase 5)**: depende de US1; usa datos de US2 si existen (el export funciona sin mapeos).
- **US4 (Phase 6)**: depende de US1; las políticas de solo lectura cubren tablas de US2 si ya existen (si US4 va antes que US2, T039 debe incluir la regla de solo lectura).
- **US5 (Phase 7)**: depende de US1.
- **Polish**: al final.

### Within Each User Story

- Tests primero y en rojo → migración → tipos → lógica pura → acciones → UI.
- Cada fase termina con CI verde y PR revisado por el owner.

### Parallel Opportunities

- Tareas [P] de tests dentro de una fase.
- Tras US1: US3, US4 y US5 pueden avanzar en paralelo con US2 (ramas distintas, migraciones con timestamps distintos).

---

## Parallel Example: User Story 2

```bash
Task: "Tests unitarios src/lib/mapping/status.test.ts"
Task: "Tests unitarios src/lib/mapping/warnings.test.ts"
Task: "Test pgTAP supabase/tests/03_mappings.test.sql"
Task: "Test e2e tests/e2e/mapping.spec.ts"
```

---

## Implementation Strategy

### MVP First

1. Setup + Foundational (PR 1) → login en producción.
2. US1 (PR 2) → validar con el owner.
3. US2 (PR 3) + US3 (PR 4) → MVP completo: reemplaza el Excel manual.

### Incremental Delivery

4. US4 (PR 5) → trazabilidad.
5. US5 (PR 6) → productividad.
6. Polish.

---

## Notes

- Commits `feat(MAP-<n>): …`; un issue de Jira por historia y por la fase Foundational.
- Nunca editar migraciones ya mergeadas; crear una nueva.
- Verificar que los tests fallan antes de implementar.
