# Implementation Plan: Mapeo de integraciones con exportación a Excel

**Branch**: `docs/001-integration-mapping` (spec) · ramas de implementación `MAP-<n>-…` por
historia | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-integration-mapping/spec.md`

## Summary

Aplicación web autenticada (magic link) donde cada usuario, en su espacio de trabajo, registra
integraciones con un formato de origen y uno de destino, describe sus campos (uno a uno o
pegando filas), mapea cada campo de destino a uno o más campos de origen con regla, valor por
defecto/constante y notas, controla el estado del acuerdo (borrador → en revisión → acordado,
con reapertura versionada) y exporta todo a un `.xlsx` de cuatro hojas. Next.js 16 (App Router,
Server Actions) sobre Supabase (Postgres + Auth + RLS); invariantes en la base, reglas de
presentación en TypeScript puro; Excel con `exceljs` en un Route Handler.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 22, SQL (Postgres 17 en Supabase)

**Primary Dependencies**: Next.js 16.5 (App Router, `cacheComponents`), React 19, Tailwind 4,
shadcn/ui, `@supabase/ssr` + `@supabase/supabase-js`, Zod 4, `exceljs`,
`@tanstack/react-table`

**Storage**: Supabase Postgres con RLS; migraciones en `supabase/migrations`

**Testing**: Vitest + Testing Library (unit/componentes), pgTAP vía `supabase test db`
(esquema/RLS), Playwright (e2e contra Supabase local con Mailpit)

**Target Platform**: Web, navegadores de escritorio modernos; despliegue en Vercel (runtime
Node), Supabase cloud (staging y prod)

**Project Type**: Aplicación web full-stack en un solo proyecto Next.js

**Performance Goals**: editor y exportación con 500 campos por lado en < 3 s percibidos
(SC-004); autoguardado con feedback < 1 s

**Constraints**: datos aislados por workspace (SC-005); sin pérdida de cambios confirmados
(SC-006); UI en español y accesible; Server Actions con body ≤ 1 MB (suficiente para 500 filas
pegadas)

**Scale/Scope**: decenas de usuarios iniciales, decenas de integraciones por usuario, ≤ 500
campos por formato; ~8 pantallas

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principio                          | Cómo se cumple                                                                                                                                               | Estado |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| I. Especificación antes que código | spec + clarificaciones + este plan se aprueban por PR antes de implementar; historia ↔ issue Jira                                                            | ✅     |
| II. Tests primero                  | tasks.md ordena tests antes de implementación en cada historia; unit (Vitest), RLS (pgTAP), e2e (Playwright)                                                 | ✅     |
| III. PR aprobado por el owner      | una rama/PR por historia, CI requerido, merge solo del owner                                                                                                 | ✅     |
| IV. Seguridad por defecto          | RLS en todas las tablas, `is_workspace_member` security definer, Zod en cada acción, verificación de usuario en acciones y handlers, migraciones versionadas | ✅     |
| V. Simplicidad                     | sin caché por usuario ni virtualización salvo que lo exijan las métricas; lógica de dominio pura en `src/lib`                                                | ✅     |

**Re-check post-diseño**: ✅ sin violaciones; Complexity Tracking vacío.

## Project Structure

### Documentation (this feature)

```text
specs/001-integration-mapping/
├── plan.md              # Este archivo
├── research.md          # Decisiones técnicas (fase 0)
├── data-model.md        # Esquema, RLS, transiciones (fase 1)
├── quickstart.md        # Guía de validación (fase 1)
├── contracts/
│   ├── routes.md        # Rutas de UI y acceso
│   ├── server-actions.md# Acciones, inputs y resultados
│   └── export-xlsx.md   # Endpoint y estructura del Excel
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── proxy.ts                         # refresco de sesión + redirección optimista
├── app/
│   ├── layout.tsx · page.tsx        # raíz; / redirige según sesión
│   ├── login/ (page.tsx, actions.ts)
│   ├── auth/confirm/route.ts        # verifica magic link (token_hash o code)
│   └── (app)/                       # grupo autenticado: layout con header y Suspense
│       └── integrations/
│           ├── page.tsx · actions.ts · new/page.tsx
│           └── [id]/
│               ├── page.tsx         # resumen + estado
│               ├── formats/[side]/page.tsx · formats/actions.ts
│               ├── mapping/page.tsx · mapping/actions.ts
│               └── export/route.ts
├── components/
│   ├── ui/                          # shadcn/ui
│   ├── integrations/ · fields/ · mapping/   # componentes de feature
├── lib/
│   ├── supabase/ (server.ts, client.ts, proxy.ts)
│   ├── auth/require-user.ts
│   ├── domain/ (types.ts, labels.ts)
│   ├── validation/ (integration.ts, field.ts, mapping.ts)   # Zod
│   ├── mapping/ (status.ts, warnings.ts, summary.ts)        # reglas puras
│   ├── fields/parse-pasted.ts
│   ├── export/ (build-workbook.ts, filename.ts)
│   └── data/ (integrations.ts, fields.ts, mappings.ts)      # consultas Supabase server-side
└── types/database.ts                # generado

supabase/
├── migrations/                      # 1 migración por historia que toca esquema
├── tests/                           # pgTAP: rls, status, constraints
└── seed.sql                         # datos demo para desarrollo local

tests/e2e/                           # Playwright: auth, integrations, fields, mapping, export, status
```

**Structure Decision**: proyecto único Next.js (ya creado en el bootstrap). Tests unitarios junto
al código (`*.test.ts`), e2e en `tests/e2e/`, tests de base en `supabase/tests/`. La lógica de
dominio en `src/lib/` no depende de React ni de Supabase, para reutilizarla en features futuras
(por ejemplo tablas de equivalencia, feature 002).

## Delivery plan (PRs)

Cada PR: rama `MAP-<n>-…`, tests primero, CI verde, preview de Vercel, merge del owner.

| PR  | Contenido                                                                                                                                               | Historias  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1   | Fundaciones: migración base (workspaces, RLS helpers), Supabase SSR, proxy, login magic link, layout autenticado, e2e de login en CI con Supabase local | FR-001–004 |
| 2   | Integraciones + formatos + campos (CRUD, reorden, unicidad)                                                                                             | US1        |
| 3   | Editor de mapeo (multi-origen, constantes, pendientes, advertencias)                                                                                    | US2        |
| 4   | Exportación a Excel                                                                                                                                     | US3        |
| 5   | Estados del acuerdo y reapertura versionada                                                                                                             | US4        |
| 6   | Carga rápida pegando filas                                                                                                                              | US5        |

## Complexity Tracking

Sin violaciones de la constitución.
