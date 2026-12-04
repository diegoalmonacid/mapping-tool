# Contract: Exportación a Excel

## Endpoint

`GET /integrations/{id}/export` — Route Handler `src/app/(app)/integrations/[id]/export/route.ts`.

| Caso                                        | Respuesta             |
| ------------------------------------------- | --------------------- |
| Sin sesión                                  | `401`                 |
| Integración inexistente o de otro workspace | `404`                 |
| OK                                          | `200`, cuerpo `.xlsx` |

Headers OK:

- `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- `Content-Disposition: attachment; filename="<ascii>.xlsx"; filename*=UTF-8''<utf8>.xlsx`
- `Cache-Control: no-store`

Nombre: `mapeo-<nombre-integración-slug>-v<version>-<AAAA-MM-DD>.xlsx` (FR-019).

## Libro (FR-018)

Todas las hojas: fila 1 de encabezados en negrita con fondo gris, fija (freeze), autofiltro,
anchos de columna ajustados (máx. 60), texto con ajuste de línea.

### Hoja "Resumen" (pares etiqueta / valor)

Integración · Cliente · Descripción · Sistema origen (tipo de formato) · Sistema destino (tipo de
formato) · Estado · Versión · Fecha de exportación · Campos origen · Campos destino · Campos
destino mapeados · Obligatorios pendientes · Campos de origen sin uso.

### Hoja "Mapeo" (una fila por campo de destino, en orden)

| # | Campo destino | Ruta destino | Tipo destino | Obligatorio | Campo(s) origen | Ruta(s) origen | Regla de transformación | Valor por defecto | Valor constante | Estado | Advertencias | Notas |

- Varios orígenes: nombres y rutas en la misma celda, separados por salto de línea, en orden.
- Estado: "Mapeado", "Pendiente", "No aplica".
- Filas obligatorias pendientes con fondo amarillo claro (`FFF4CC`).

### Hojas "Formato origen" y "Formato destino"

| # | Nombre | Ruta | Tipo | Obligatorio | Largo máx. | Formato | Descripción | Ejemplo |

En "Formato origen", columna extra "Usado en mapeo" (Sí/No).

## Verificación

Test unitario de `buildMappingWorkbook` relee el buffer con `exceljs` y valida nombres de
hojas, encabezados, filas, resaltado y caracteres especiales (acentos, ñ, saltos de línea).
Test e2e descarga el archivo y valida el nombre y la hoja "Mapeo".
