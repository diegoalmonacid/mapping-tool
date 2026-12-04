# Data Model: Mapeo de integraciones

Postgres (Supabase). Todas las tablas en el esquema `public`, con RLS habilitado. Claves `uuid`
(`gen_random_uuid()`), timestamps `timestamptz` con `default now()`. `updated_at` se mantiene
con un trigger común `set_updated_at()`.

## Enums

| Enum                 | Valores                                                                          |
| -------------------- | -------------------------------------------------------------------------------- |
| `integration_status` | `draft`, `in_review`, `agreed`                                                   |
| `format_side`        | `source`, `target`                                                               |
| `format_type`        | `json`, `xml`, `csv`, `fixed_width`, `excel`, `other`                            |
| `field_data_type`    | `string`, `integer`, `decimal`, `date`, `datetime`, `boolean`, `object`, `array` |
| `workspace_role`     | `owner`, `member`                                                                |

Etiquetas en español (UI y Excel) se resuelven en `src/lib/domain/labels.ts`, no en la base.

## Entidades

### workspaces

| Columna      | Tipo        | Reglas                     |
| ------------ | ----------- | -------------------------- |
| `id`         | uuid PK     |                            |
| `name`       | text        | not null, 1–100 caracteres |
| `created_at` | timestamptz |                            |

### workspace_members

| Columna        | Tipo                           | Reglas                    |
| -------------- | ------------------------------ | ------------------------- |
| `workspace_id` | uuid FK → workspaces (cascade) | PK compuesta              |
| `user_id`      | uuid FK → auth.users (cascade) | PK compuesta              |
| `role`         | workspace_role                 | not null, default `owner` |
| `created_at`   | timestamptz                    |                           |

Alta automática: trigger `on_auth_user_created` (after insert en `auth.users`) ejecuta la función
`security definer` `handle_new_user()` que crea el workspace "Mi espacio" y la membresía `owner`
(FR-002).

### integrations

| Columna                    | Tipo                           | Reglas                    |
| -------------------------- | ------------------------------ | ------------------------- |
| `id`                       | uuid PK                        |                           |
| `workspace_id`             | uuid FK → workspaces (cascade) | not null, índice          |
| `name`                     | text                           | not null, 1–150           |
| `client_name`              | text                           | not null, 1–150           |
| `description`              | text                           | ≤ 2000                    |
| `status`                   | integration_status             | not null, default `draft` |
| `version`                  | integer                        | not null, default 1, ≥ 1  |
| `status_changed_at`        | timestamptz                    | not null, default now()   |
| `created_by`               | uuid FK → auth.users           | default `auth.uid()`      |
| `created_at`, `updated_at` | timestamptz                    |                           |

Al insertar una integración, un trigger crea sus dos `formats` (source y target) vacíos para
garantizar FR-007. Las funciones `create_integration(...)` y `update_integration(...)`
(`security invoker`, respetan RLS) guardan la integración y los sistemas de origen/destino en una
sola transacción. Los formatos no se insertan ni eliminan desde el cliente (solo vía trigger y
cascada) y solo `system_name`/`format_type` son editables.

### formats

| Columna                    | Tipo                             | Reglas                                    |
| -------------------------- | -------------------------------- | ----------------------------------------- |
| `id`                       | uuid PK                          |                                           |
| `integration_id`           | uuid FK → integrations (cascade) | not null                                  |
| `side`                     | format_side                      | not null; `unique (integration_id, side)` |
| `system_name`              | text                             | not null, 1–150                           |
| `format_type`              | format_type                      | not null, default `other`                 |
| `created_at`, `updated_at` | timestamptz                      |                                           |

### fields

| Columna                    | Tipo                        | Reglas                                                                  |
| -------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| `id`                       | uuid PK                     |                                                                         |
| `format_id`                | uuid FK → formats (cascade) | not null                                                                |
| `name`                     | text                        | not null, 1–200                                                         |
| `path`                     | text                        | not null, 1–500, sin espacios al inicio/fin; `unique (format_id, path)` |
| `data_type`                | field_data_type             | not null, default `string`                                              |
| `is_required`              | boolean                     | not null, default false                                                 |
| `max_length`               | integer                     | null o > 0                                                              |
| `pattern`                  | text                        | ≤ 200 (formato esperado, ej. `AAAA-MM-DD`)                              |
| `description`              | text                        | ≤ 2000                                                                  |
| `example`                  | text                        | ≤ 500                                                                   |
| `position`                 | integer                     | not null; orden dentro del formato                                      |
| `created_at`, `updated_at` | timestamptz                 |                                                                         |

Reordenar: la función `reorder_fields(format_id, ordered_ids uuid[])` reescribe `position` en
una sola transacción.

### field_mappings

Una fila por campo de destino que el usuario haya tocado; la ausencia de fila equivale a
"pendiente sin datos".

| Columna                    | Tipo                             | Reglas                                                                                  |
| -------------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| `id`                       | uuid PK                          |                                                                                         |
| `integration_id`           | uuid FK → integrations (cascade) | not null (desnormalizado para RLS/consultas)                                            |
| `target_field_id`          | uuid FK → fields (cascade)       | not null, **unique**; debe ser de un formato `target` de la misma integración (trigger) |
| `is_constant`              | boolean                          | not null, default false                                                                 |
| `constant_value`           | text                             | ≤ 500; requerido si `is_constant`                                                       |
| `transform_rule`           | text                             | ≤ 2000                                                                                  |
| `default_value`            | text                             | ≤ 500                                                                                   |
| `notes`                    | text                             | ≤ 2000                                                                                  |
| `is_not_applicable`        | boolean                          | not null, default false                                                                 |
| `created_at`, `updated_at` | timestamptz                      |                                                                                         |

### field_mapping_sources

Orígenes ordenados de un mapeo (clarificación: uno o más orígenes).

| Columna           | Tipo                               | Reglas                                                                          |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| `mapping_id`      | uuid FK → field_mappings (cascade) | PK compuesta                                                                    |
| `source_field_id` | uuid FK → fields (cascade)         | PK compuesta; debe ser de un formato `source` de la misma integración (trigger) |
| `position`        | integer                            | not null                                                                        |

Al eliminar un campo de origen, el `cascade` quita la fila de origen y el mapeo queda pendiente
si no le quedan orígenes (US2, escenario 5). La advertencia previa la calcula la aplicación.

## Reglas derivadas (calculadas, no almacenadas)

Implementadas como funciones puras en `src/lib/mapping/` y testeadas unitariamente:

- **Estado de fila** (FR-012/FR-013):
  `not_applicable` si `is_not_applicable`; `mapped` si tiene ≥ 1 origen o `is_constant` con
  valor; si no, `pending`.
- **Pendientes de la integración**: cantidad de campos de destino `is_required` con estado
  `pending`.
- **Advertencias** (FR-014): tipo de algún origen ≠ tipo destino (con compatibilidades:
  `integer` → `decimal`, cualquier tipo → `string`); `max_length` de origen > `max_length`
  destino.
- **Campos de origen sin uso** (FR-016): campos `source` sin filas en `field_mapping_sources`.

## Transiciones de estado (US4)

```text
draft ──► in_review ──► agreed
  ▲  ◄──────┘             │
  └──── reopen (version+1)┘
draft ──► agreed (con confirmación si hay pendientes; la confirmación es de UI)
```

- Trigger `enforce_integration_status_transition` en `integrations` rechaza transiciones no
  listadas y actualiza `status_changed_at`.
- `agreed → draft` solo mediante la función `reopen_integration(integration_id)`, que además
  incrementa `version`.
- Solo lectura (FR-022): la función `is_integration_editable(integration_id)` (`status <>
'agreed'`) se exige en las políticas de insert/update/delete de `formats`, `fields`,
  `field_mappings` y `field_mapping_sources`, y en el update de `integrations` salvo el cambio de
  estado.

## Seguridad (RLS)

- Función `is_workspace_member(ws uuid)` `security definer`, `stable`, `search_path` fijo:
  `exists (select 1 from workspace_members where workspace_id = ws and user_id = auth.uid())`.
- `workspaces` / `workspace_members`: select si es miembro; sin insert/update/delete desde el
  cliente en esta feature (solo vía `handle_new_user`).
- `integrations`: select/insert/update/delete si `is_workspace_member(workspace_id)`.
- `formats`, `fields`, `field_mappings`, `field_mapping_sources`: acceso si el usuario es miembro
  del workspace de la integración a la que pertenecen (vía join a `integrations`), más la regla
  de solo lectura.
- Rol `anon`: sin acceso a ninguna tabla.
- Tests pgTAP en `supabase/tests/` cubren: aislamiento entre dos usuarios, solo lectura en
  `agreed`, transiciones inválidas, unicidad de ruta y coherencia origen/destino de mapeos.

## Volumen esperado

Hasta 500 campos por formato y decenas de integraciones por usuario. Índices: `integrations
(workspace_id)`, `formats (integration_id)`, `fields (format_id, position)`, `field_mappings
(integration_id)`, `field_mapping_sources (source_field_id)`.
