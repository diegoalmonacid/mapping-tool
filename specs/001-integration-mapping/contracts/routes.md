# Contract: Rutas de la UI

| Ruta                                        | Acceso  | Contenido                                                                        | US / FR     |
| ------------------------------------------- | ------- | -------------------------------------------------------------------------------- | ----------- |
| `/`                                         | público | Redirige a `/integrations` con sesión, si no a `/login`                          | FR-004      |
| `/login`                                    | público | Formulario de email para magic link y mensaje "revisa tu correo"                 | FR-001      |
| `/auth/confirm` (route handler)             | público | Verifica `token_hash` y redirige a `/integrations`                               | FR-001      |
| `/integrations`                             | sesión  | Listado con búsqueda, estado, versión, pendientes, fecha                         | FR-006      |
| `/integrations/new`                         | sesión  | Alta de integración con sistemas de origen y destino                             | US1, FR-005 |
| `/integrations/[id]`                        | sesión  | Resumen, estado y acciones (cambiar estado, reabrir, exportar, editar, eliminar) | US4         |
| `/integrations/[id]/edit`                   | sesión  | Edición de nombre, cliente, descripción y sistemas de origen/destino             | US1, FR-005 |
| `/integrations/[id]/formats/source`         | sesión  | Campos de origen: alta, edición, orden, eliminación, pegar filas                 | US1, US5    |
| `/integrations/[id]/formats/target`         | sesión  | Ídem para destino                                                                | US1, US5    |
| `/integrations/[id]/mapping`                | sesión  | Editor de mapeo con pendientes, filtro y advertencias                            | US2         |
| `/integrations/[id]/export` (route handler) | sesión  | Descarga `.xlsx`                                                                 | US3         |

Rutas con sesión: `proxy.ts` redirige a `/login` si no hay sesión (optimista); la página
vuelve a validar. Integraciones de otros workspaces → `notFound()`.
