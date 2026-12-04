# Contract: Server Actions

Todas las acciones: `'use server'`, verifican usuario (`auth.getUser()`), validan con Zod y
devuelven:

```ts
type ActionResult<T = void> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

Errores de RLS/no encontrado se devuelven como `{ ok: false, error: "No encontrado" }` (nunca
filtran existencia de datos ajenos). Violaciones de unicidad de ruta → `fieldErrors.path`.
Integración `agreed` → `{ ok: false, error: "La integración está acordada; reábrela para
editar" }`.

## Auth — `src/app/login/actions.ts`

| Acción             | Input (Zod)          | Resultado                                                                    | FR     |
| ------------------ | -------------------- | ---------------------------------------------------------------------------- | ------ |
| `requestMagicLink` | `{ email: email() }` | `ActionResult` (siempre `ok` si el email es válido, para no revelar cuentas) | FR-001 |
| `signOut`          | —                    | redirige a `/login`                                                          | FR-001 |

## Integraciones — `src/app/(app)/integrations/actions.ts`

| Acción                    | Input                                                                                                        | Resultado                                                                                                                                       | FR             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `createIntegration`       | `{ name, clientName, description?, source: { systemName, formatType }, target: { systemName, formatType } }` | `ActionResult<{ id }>` y redirige al detalle                                                                                                    | FR-005, FR-007 |
| `updateIntegration`       | `{ id, name, clientName, description?, source, target }`                                                     | `ActionResult`                                                                                                                                  | FR-005         |
| `deleteIntegration`       | `{ id, confirmName }` (`confirmName` debe igualar `name`)                                                    | `ActionResult`, redirige al listado                                                                                                             | FR-005         |
| `changeIntegrationStatus` | `{ id, to: 'in_review' \| 'agreed' \| 'draft', acknowledgePending?: boolean }`                               | `ActionResult<{ status, version }>`; si `to='agreed'` con pendientes y sin `acknowledgePending` → `{ ok:false, error:"pending", pendingCount }` | FR-020, FR-021 |
| `reopenIntegration`       | `{ id }`                                                                                                     | `ActionResult<{ version }>`                                                                                                                     | FR-022         |

## Campos — `src/app/(app)/integrations/[id]/formats/actions.ts`

| Acción                | Input                                                                                          | Resultado                                                                                                                          | FR     |
| --------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `createField`         | `{ formatId, name, path, dataType, isRequired, maxLength?, pattern?, description?, example? }` | `ActionResult<{ id }>` (posición al final)                                                                                         | FR-008 |
| `updateField`         | `{ id, ...mismos campos }`                                                                     | `ActionResult`                                                                                                                     | FR-008 |
| `deleteField`         | `{ id, confirm: boolean }`                                                                     | sin `confirm` y con mapeos → `{ ok:false, error:"in_use", affectedMappings: {targetFieldName}[] }`; con `confirm` → `ActionResult` | FR-009 |
| `reorderFields`       | `{ formatId, orderedIds: uuid[] }` (debe contener exactamente los ids del formato)             | `ActionResult`                                                                                                                     | FR-008 |
| `previewPastedFields` | `{ formatId, text }`                                                                           | `ActionResult<{ rows: ParsedField[], errors: {line, message}[] }>` (sin escribir)                                                  | FR-010 |
| `createFieldsBulk`    | `{ formatId, rows: FieldInput[] }` (≤ 500)                                                     | `ActionResult<{ created: number }>`; todo o nada                                                                                   | FR-010 |

## Mapeo — `src/app/(app)/integrations/[id]/mapping/actions.ts`

| Acción        | Input                                                                                                                                                      | Resultado                                                                                           | FR            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------- |
| `saveMapping` | `{ integrationId, targetFieldId, sourceFieldIds: uuid[] (ordenados), isConstant, constantValue?, transformRule?, defaultValue?, notes?, isNotApplicable }` | `ActionResult<{ rowStatus, warnings: Warning[] }>` (upsert por `targetFieldId`, reemplaza orígenes) | FR-012–FR-015 |
