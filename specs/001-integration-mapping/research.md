# Research: Mapeo de integraciones

Decisiones técnicas de la fase 0. No quedan `NEEDS CLARIFICATION` en el Technical Context.

## R1. Autenticación con Supabase en Next.js 16

- **Decision**: `@supabase/ssr` con cookies. Login por magic link (`signInWithOtp`) y
  confirmación en el Route Handler `src/app/auth/confirm/route.ts` (`verifyOtp` con
  `token_hash`). Refresco de sesión en `src/proxy.ts` (Next 16 renombró `middleware.ts` →
  `proxy.ts` y la función `middleware` → `proxy`; no se exporta `runtime`). Matcher que excluye
  `_next/static`, `_next/image`, favicon e imágenes.
- **Rationale**: es el patrón oficial de Supabase para SSR; sin contraseñas que gestionar
  (FR-001). El proxy solo hace chequeos optimistas; cada Server Action, página y Route Handler
  vuelve a verificar el usuario con `supabase.auth.getUser()` (la doc de Next exige autorizar
  dentro de cada acción).
- **Alternatives**: Auth.js (duplicaría usuarios fuera de Supabase y complica RLS); email +
  contraseña (más fricción y flujos de recuperación).

## R2. Datos por usuario con `cacheComponents: true`

- **Decision**: los componentes que leen la sesión o datos del usuario se renderizan dentro de
  `<Suspense>` con skeletons; el layout autenticado no hace `await` de la sesión en el nivel
  superior. No se usa `'use cache'` para datos de negocio en esta feature (todo es por usuario y
  cambia seguido); las lecturas son dinámicas por request.
- **Rationale**: leer `cookies()` fuera de Suspense es error de build con cacheComponents; la
  caché por usuario agrega complejidad sin necesidad con los volúmenes esperados (YAGNI).
- **Alternatives**: `'use cache: private'` + `cacheTag` por usuario: se reconsiderará si SC-004
  no se cumple.

## R3. Mutaciones

- **Decision**: Server Actions por dominio (`src/app/(app)/integrations/.../actions.ts`), cada una:
  (1) obtiene usuario, (2) valida input con Zod (esquemas compartidos en `src/lib/validation/`),
  (3) llama a Supabase con el cliente de servidor (RLS hace la autorización real),
  (4) `revalidatePath` / `refresh()` y devuelve `{ ok: true, data } | { ok: false, error,
fieldErrors? }`. Se usa `useActionState` en formularios y llamadas directas con estado
  optimista (`useOptimistic`) en el editor de mapeo para el autoguardado (FR-015).
- **Rationale**: sin capa de API extra; tipos de punta a punta; la doc indica que las acciones
  se despachan en serie por cliente, lo que evita carreras en el autoguardado.
- **Alternatives**: Route Handlers REST + fetch desde el cliente (más código, sin beneficio
  hoy); acceso directo desde el navegador con supabase-js (dispersa validación).

## R4. Reglas de negocio en la base

- **Decision**: invariantes críticas en Postgres (RLS, unicidad de ruta, coherencia
  origen/destino, transiciones de estado, solo lectura en `agreed`, creación de formatos y
  workspace por triggers) y reglas de presentación (pendientes, advertencias) en TypeScript puro.
- **Rationale**: principio IV (seguridad por defecto) y defensa en profundidad: aunque la UI
  falle, la base no permite estados inválidos. Lo calculado en TS es fácil de testear y no
  necesita persistirse.
- **Alternatives**: todo en la aplicación (riesgo de inconsistencias); vistas materializadas
  para pendientes (innecesario a esta escala).

## R5. Generación de Excel

- **Decision**: `exceljs` en un Route Handler `GET /integrations/[id]/export` que construye el
  libro con una función pura `buildMappingWorkbook(snapshot)` en `src/lib/export/` y responde con
  `workbook.xlsx.writeBuffer()`, `Content-Type:
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` y `Content-Disposition`
  con nombre saneado (RFC 5987 para acentos). El handler es dinámico por leer cookies.
- **Rationale**: `exceljs` soporta estilos, filas fijas, autofiltros y colores (FR-018) y
  funciona en runtime Node de Vercel; separar el armado del libro permite testearlo leyendo el
  buffer con la misma librería (SC-003).
- **Alternatives**: SheetJS community (estilos limitados en la versión libre); generar en el
  navegador (expone toda la lógica y duplica la carga de datos).

## R6. Editor de mapeo

- **Decision**: tabla con TanStack Table (`@tanstack/react-table`) + componentes shadcn/ui
  (Combobox multi-selección para orígenes, Textarea, Badge para estado y advertencias), filtro
  "solo pendientes", y virtualización (`@tanstack/react-virtual`) solo si las pruebas con 500
  filas no cumplen SC-004.
- **Rationale**: tabla headless accesible y tipada; virtualización solo si hace falta (YAGNI).
- **Alternatives**: AG Grid (pesado, licencia para funciones avanzadas); grilla tipo planilla
  editable (UX más compleja para textos largos).

## R7. Carga rápida pegando filas (US5)

- **Decision**: parser puro `parsePastedFields(text)` en `src/lib/fields/` que acepta TSV
  (lo que copian Excel/Sheets), detecta encabezado opcional, mapea tipos por sinónimos en español
  e inglés ("texto", "string", "fecha", "date"...), y devuelve filas válidas + errores por fila;
  la inserción es una única llamada `insert` de todas las filas (atómica en PostgREST).
- **Rationale**: cubre el caso real (copiar desde la planilla del cliente) sin subir archivos.
- **Alternatives**: importar CSV/XLSX como archivo (fuera de alcance, feature futura).

## R8. Estrategia de pruebas

- **Decision**:
  - Vitest: funciones puras (`mapping/status`, `mapping/warnings`, `fields/parse-pasted`,
    `export/build-workbook`, esquemas Zod) y componentes clave con Testing Library.
  - pgTAP (`supabase test db`): RLS entre dos usuarios, solo lectura, transiciones, triggers.
  - Playwright contra Supabase local: login por magic link leyendo el email desde Mailpit
    (`http://127.0.0.1:54324`), flujo completo crear → cargar → mapear → exportar y validar el
    archivo descargado.
  - CI: el job e2e levanta Supabase local (`supabase start`) y usa sus keys.
- **Rationale**: principio II; cada capa se prueba donde es más barata.

## R9. Tipos de base de datos

- **Decision**: `src/types/database.ts` generado con `supabase gen types typescript --local`,
  versionado y verificado en CI (el job de base compara el archivo generado con el commiteado).
- **Rationale**: tipos exactos para el cliente Supabase; CI detecta migraciones sin regenerar.
