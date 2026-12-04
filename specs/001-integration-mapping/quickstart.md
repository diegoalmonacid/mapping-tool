# Quickstart: validar la feature 001

## Requisitos

- Node 22+, npm, Docker Desktop (para Supabase local).
- `npm install` y `npx playwright install chromium`.

## Levantar

```bash
npm run db:start          # Supabase local; aplica supabase/migrations
cp .env.example .env.local   # pegar URL y publishable key que imprime db:start
npm run dev
```

Emails de magic link: Mailpit en http://127.0.0.1:54324.

## Validación automática

```bash
npm run db:test     # RLS, solo lectura, transiciones (ver data-model.md § Seguridad)
npm test            # reglas de mapeo, parser de filas pegadas, armado del Excel
npm run test:e2e    # flujo completo con Supabase local
```

## Validación manual (escenarios de la spec)

1. **US1**: entrar con un email → crear integración "Demo" (cliente "ACME", origen JSON, destino
   CSV) → cargar 5 campos por lado → recargar: todo persiste. Intentar ruta duplicada: error.
2. **US2**: abrir Mapeo → el contador muestra los obligatorios pendientes → mapear uno con dos
   orígenes y una regla, otro como constante, otro como "No aplica" → filtro "solo pendientes"
   → recargar: persiste. Mapear `string` → `integer`: aparece advertencia.
3. **US3**: Exportar → abrir en Excel/LibreOffice/Sheets → 4 hojas según
   [contracts/export-xlsx.md](contracts/export-xlsx.md), pendientes resaltados.
4. **US4**: pasar a "En revisión" y "Acordado" (con pendientes pide confirmación) → los controles
   de edición desaparecen → "Reabrir" → Borrador v2, editable.
5. **US5**: copiar 30 filas desde una planilla → pegar en Formato destino → vista previa con
   errores marcados → corregir → confirmar: 30 campos creados.
6. **Aislamiento**: con un segundo email, abrir la URL de la integración del primero → "No
   encontrada".
