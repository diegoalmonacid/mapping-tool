# Feature Specification: Mapeo de integraciones con exportación a Excel

**Feature Branch**: `docs/001-integration-mapping`

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "Aplicación web para gestionar el acuerdo de mapeo entre dos formatos
para la integración de un software con el del cliente. Interfaz gráfica que permita hacerlo
fácilmente y exportar a Excel el mapeo acordado. Es la funcionalidad base de un producto que
seguirá creciendo."

## User Scenarios & Testing _(mandatory)_

Actor principal: **consultor/analista de integraciones** que acuerda con un cliente cómo se
corresponden los campos del formato de su software con los del formato del cliente.

### User Story 1 - Registrar una integración y sus dos formatos (Priority: P1)

El analista crea una integración (por ejemplo "ERP Cliente X → Nuestro WMS: pedidos"), indica
cuál es el sistema de origen y cuál el de destino, y describe los campos de cada formato: nombre,
ruta dentro de la estructura, tipo de dato, si es obligatorio, largo máximo, descripción y un
ejemplo.

**Why this priority**: sin los dos formatos descritos no hay nada que mapear; es el cimiento de
todo el producto.

**Independent Test**: crear una integración, cargar 5 campos de origen y 5 de destino, cerrar
sesión, volver a entrar y comprobar que todo sigue ahí tal como se cargó.

**Acceptance Scenarios**:

1. **Given** un usuario con sesión iniciada sin integraciones, **When** crea una integración con
   nombre, cliente, sistema de origen y sistema de destino, **Then** la integración aparece en su
   listado en estado "Borrador".
2. **Given** una integración en borrador, **When** agrega un campo al formato de destino con
   nombre, ruta, tipo y obligatoriedad, **Then** el campo aparece en el formato de destino en el
   orden en que fue agregado.
3. **Given** un formato con campos, **When** el usuario edita, reordena o elimina un campo,
   **Then** el cambio se refleja de inmediato y persiste al recargar.
4. **Given** un formato que ya tiene un campo con la ruta `pedido.cliente.id`, **When** el
   usuario intenta agregar otro campo con la misma ruta en ese formato, **Then** el sistema lo
   impide e informa que la ruta ya existe.

---

### User Story 2 - Mapear campos de destino a origen con reglas (Priority: P1)

Para cada campo del formato de destino, el analista indica de qué campo(s) de origen sale su
valor, la regla de transformación en lenguaje natural (por ejemplo "convertir fecha a
AAAA-MM-DD"), un valor por defecto si el origen viene vacío, y notas para el cliente. Un campo de
destino también puede tomar un valor fijo sin campo de origen. La pantalla muestra claramente qué
campos obligatorios de destino aún no tienen mapeo.

**Why this priority**: es el núcleo del acuerdo con el cliente; junto con la US1 constituye el
MVP usable.

**Independent Test**: con una integración con campos cargados, mapear todos los campos
obligatorios de destino y verificar que el indicador de pendientes llega a cero y que los mapeos
persisten al recargar.

**Acceptance Scenarios**:

1. **Given** una integración con campos de origen y destino, **When** el usuario abre el editor
   de mapeo, **Then** ve una fila por cada campo de destino, en el orden del formato, con su tipo
   y obligatoriedad.
2. **Given** una fila de destino, **When** el usuario elige uno o más campos de origen, escribe una regla
   y un valor por defecto, **Then** el mapeo queda guardado sin pasos adicionales.
3. **Given** campos obligatorios de destino sin mapear, **When** el usuario mira el editor,
   **Then** ve cuántos faltan y puede filtrar para mostrar solo esos.
4. **Given** un campo de destino con valor fijo, **When** el usuario lo marca como "valor
   constante" e ingresa el valor, **Then** el campo cuenta como mapeado aunque no tenga origen.
5. **Given** un campo de origen ya usado en un mapeo, **When** el usuario elimina ese campo del
   formato de origen, **Then** el sistema advierte qué mapeos se verán afectados antes de
   confirmar, y esos mapeos quedan sin origen (pendientes) tras la confirmación.
6. **Given** un mapeo donde el tipo del campo de origen difiere del de destino, **When** se
   muestra la fila, **Then** se indica la diferencia de tipos como advertencia (no bloquea).

---

### User Story 3 - Exportar el mapeo acordado a Excel (Priority: P1)

El analista descarga un archivo Excel con el mapeo para compartirlo con el cliente o adjuntarlo
al acuerdo de integración.

**Why this priority**: el Excel es el entregable que hoy se intercambia con el cliente; sin
exportación la herramienta no reemplaza el proceso actual.

**Independent Test**: exportar una integración con mapeos y abrir el archivo en Excel y en
Google Sheets, verificando que contiene la información cargada.

**Acceptance Scenarios**:

1. **Given** una integración con mapeos, **When** el usuario pulsa "Exportar a Excel",
   **Then** descarga un archivo `.xlsx` cuyo nombre incluye el nombre de la integración, la
   versión y la fecha.
2. **Given** el archivo exportado, **When** se abre, **Then** contiene una hoja de resumen
   (integración, cliente, sistemas, estado, versión, fecha de exportación, totales de campos y
   pendientes), una hoja de mapeo (campo destino, ruta, tipo, obligatorio, campo(s) de origen,
   regla, valor por defecto/constante, notas) y una hoja por cada formato con su lista de campos.
3. **Given** una integración con campos obligatorios sin mapear, **When** se exporta, **Then** el
   archivo se genera igualmente y las filas pendientes quedan resaltadas y contabilizadas en el
   resumen.
4. **Given** textos con acentos, ñ, saltos de línea o caracteres especiales, **When** se exporta,
   **Then** se ven correctamente en el archivo.

---

### User Story 4 - Estado del acuerdo (Priority: P2)

El analista marca el avance del acuerdo: "Borrador" → "En revisión" (compartido con el cliente)
→ "Acordado". Una vez acordada, la integración queda de solo lectura; para cambiarla hay que
"Reabrirla", lo que la devuelve a "Borrador" e incrementa su versión (v1 → v2).

**Why this priority**: da trazabilidad al acuerdo, pero el MVP ya aporta valor sin ella.

**Independent Test**: llevar una integración a "Acordado", intentar editar un mapeo y comprobar
el comportamiento definido; exportar y verificar que el estado y la versión figuran en el
resumen.

**Acceptance Scenarios**:

1. **Given** una integración en "Borrador", **When** el usuario la pasa a "En revisión" y luego a
   "Acordado", **Then** el estado se muestra en el listado y en el detalle, junto con la fecha
   del último cambio de estado.
2. **Given** una integración con obligatorios pendientes, **When** el usuario intenta marcarla
   como "Acordado", **Then** el sistema le advierte cuántos pendientes hay y le pide confirmar.
3. **Given** una integración "Acordada" en versión 1, **When** el usuario intenta editar un
   campo o un mapeo, **Then** los controles de edición no están disponibles y se le ofrece
   "Reabrir".
4. **Given** una integración "Acordada" en versión 1, **When** el usuario confirma "Reabrir",
   **Then** queda en "Borrador", versión 2, y vuelve a ser editable.

---

### User Story 5 - Carga rápida de campos pegando desde una planilla (Priority: P3)

El analista copia filas desde una planilla o documento del cliente (nombre, ruta, tipo,
obligatorio, largo, descripción, ejemplo) y las pega para crear muchos campos de una vez.

**Why this priority**: acelera mucho la carga de formatos grandes, pero se puede trabajar sin
ella cargando campo por campo.

**Independent Test**: pegar 30 filas tabuladas en un formato vacío y comprobar que se crean 30
campos con los valores correctos, y que las filas inválidas se reportan sin crear nada parcial.

**Acceptance Scenarios**:

1. **Given** un formato, **When** el usuario pega filas separadas por tabulaciones, **Then** ve
   una vista previa de los campos a crear, con los errores marcados por fila, antes de confirmar.
2. **Given** una vista previa con errores (tipo desconocido, ruta duplicada), **When** el
   usuario confirma, **Then** no se crea ningún campo hasta que los errores se corrijan o se
   excluyan esas filas.

---

### Edge Cases

- Integración sin campos en uno de los formatos: el editor de mapeo explica qué falta y enlaza a
  la carga de campos; la exportación sigue disponible.
- Campo de destino mapeado desde varios campos de origen (por ejemplo, concatenar nombre y
  apellido): se seleccionan todos los orígenes, en orden, y la regla describe cómo combinarlos;
  en el Excel se listan en la misma celda separados por salto de línea.
- Estructuras anidadas y listas (JSON/XML): se representan con rutas, por ejemplo
  `pedido.items[].sku`; el sistema no interpreta la ruta más allá de validar que no esté vacía ni
  duplicada.
- Formatos grandes: hasta 500 campos por formato deben poder cargarse, mapearse y exportarse.
- Dos pestañas abiertas editando la misma integración: gana el último guardado; no se pierden
  campos no relacionados.
- Sesión expirada mientras se edita: el usuario vuelve a iniciar sesión sin perder la
  integración ya guardada.
- Usuario que intenta abrir la URL de una integración de otro usuario: ve "no encontrada" y no
  obtiene ningún dato.
- Eliminar una integración: requiere confirmación explícita escribiendo o confirmando su nombre.

## Clarifications

### Session 2026-12-04

- Q: ¿Qué pasa al cambiar una integración "Acordada"? → A: Queda de solo lectura; "Reabrir" la
  devuelve a Borrador y sube la versión.
- Q: ¿Un campo de destino puede tener varios orígenes? → A: Sí, uno o más orígenes ordenados; la
  regla describe la combinación.
- Q: ¿Hay plantilla de Excel previa? → A: No; se define un formato propio.
- Q: ¿Tablas de equivalencia de valores en esta feature? → A: No; quedan para la feature 002.

## Requirements _(mandatory)_

### Functional Requirements

**Acceso y aislamiento**

- **FR-001**: El sistema MUST permitir iniciar sesión con un enlace enviado por email, sin
  contraseña, y cerrar sesión.
- **FR-002**: Al iniciar sesión por primera vez, el sistema MUST crear un espacio de trabajo
  personal para el usuario.
- **FR-003**: Cada usuario MUST ver y modificar solo las integraciones de los espacios de trabajo
  a los que pertenece; cualquier otro acceso MUST tratarse como inexistente.
- **FR-004**: Todas las pantallas excepto el inicio de sesión MUST requerir sesión iniciada.

**Integraciones**

- **FR-005**: Los usuarios MUST poder crear, listar, editar y eliminar integraciones con: nombre
  (obligatorio), cliente (obligatorio), descripción, sistema de origen y sistema de destino
  (nombre del sistema y tipo de formato: JSON, XML, CSV, texto de ancho fijo, Excel, otro).
- **FR-006**: El listado MUST mostrar nombre, cliente, estado, versión, cantidad de pendientes y
  fecha de última modificación, y permitir buscar por nombre o cliente.

**Formatos y campos**

- **FR-007**: Cada integración MUST tener exactamente un formato de origen y uno de destino.
- **FR-008**: Los usuarios MUST poder agregar, editar, reordenar y eliminar campos de un formato.
  Cada campo tiene: nombre (obligatorio), ruta (obligatoria, única dentro del formato), tipo de
  dato (texto, número entero, número decimal, fecha, fecha-hora, booleano, objeto, lista),
  obligatorio (sí/no), largo máximo, formato o patrón esperado, descripción y ejemplo.
- **FR-009**: Eliminar un campo que participa en mapeos MUST mostrar los mapeos afectados y
  pedir confirmación.
- **FR-010**: Los usuarios MUST poder crear campos en lote pegando filas tabuladas, con vista
  previa y validación por fila antes de confirmar (US5).

**Mapeo**

- **FR-011**: El editor de mapeo MUST mostrar una fila por cada campo de destino, en el orden del
  formato de destino.
- **FR-012**: Para cada campo de destino, los usuarios MUST poder definir: uno o más campos de
  origen ordenados (o "valor constante"), regla de transformación (texto libre), valor por defecto, notas y un estado
  de la fila (pendiente, mapeado, no aplica).
- **FR-013**: El sistema MUST considerar "pendiente" a todo campo de destino obligatorio sin
  campo de origen, sin valor constante y no marcado como "no aplica", y MUST mostrar el total de
  pendientes y permitir filtrar por ellos.
- **FR-014**: El sistema MUST advertir (sin bloquear) cuando el tipo de origen y de destino no
  coinciden o cuando el largo máximo del origen supera al del destino.
- **FR-015**: Los cambios en el editor MUST guardarse automáticamente y mostrar al usuario que se
  guardaron o que falló el guardado.
- **FR-016**: Los usuarios MUST poder ver también los campos de origen que no se usan en ningún
  mapeo.

**Exportación**

- **FR-017**: Los usuarios MUST poder exportar una integración a un archivo `.xlsx` en cualquier
  estado.
- **FR-018**: El archivo MUST contener: hoja "Resumen", hoja "Mapeo", hoja "Formato origen" y
  hoja "Formato destino", con encabezados en negrita, primera fila fija, filtros y anchos de
  columna legibles; los pendientes MUST resaltarse. El formato es propio de la herramienta (no
  existe una plantilla previa que respetar).
- **FR-019**: El nombre del archivo MUST incluir el nombre de la integración, la versión y la
  fecha de exportación.

**Estado del acuerdo**

- **FR-020**: Cada integración MUST tener un estado (Borrador, En revisión, Acordado) y un número
  de versión, visibles en listado, detalle y exportación.
- **FR-021**: Marcar como "Acordado" con pendientes MUST requerir confirmación explícita.
- **FR-022**: Una integración "Acordada" MUST ser de solo lectura (formatos, campos y mapeos)
  hasta que el usuario la "Reabra"; reabrir MUST devolverla a "Borrador" e incrementar su
  versión en 1.

### Key Entities _(include if feature involves data)_

- **Usuario**: persona que inicia sesión; pertenece a uno o más espacios de trabajo.
- **Espacio de trabajo**: agrupa integraciones y define quién puede verlas. En esta feature cada
  usuario tiene uno personal; se diseña para admitir equipos en el futuro.
- **Integración**: acuerdo de mapeo con un cliente; tiene nombre, cliente, descripción, estado,
  versión y fechas; contiene un formato de origen, uno de destino y sus mapeos.
- **Formato**: descripción de uno de los dos lados (origen o destino): sistema, tipo de formato
  y lista ordenada de campos.
- **Campo**: elemento de un formato con nombre, ruta, tipo, obligatoriedad, largo, patrón,
  descripción y ejemplo.
- **Mapeo de campo**: correspondencia para un campo de destino: uno o más orígenes ordenados o
  un valor constante, regla,
  valor por defecto, notas y estado de la fila.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Un usuario nuevo crea su primera integración, carga 10 campos por lado, mapea los
  obligatorios y exporta el Excel en menos de 15 minutos sin ayuda.
- **SC-002**: Con 30 filas pegadas desde una planilla, la carga de un formato completo toma menos
  de 2 minutos.
- **SC-003**: El archivo exportado abre sin errores ni advertencias en Microsoft Excel, LibreOffice
  y Google Sheets, y reproduce el 100 % de los campos y mapeos cargados.
- **SC-004**: Con formatos de 500 campos por lado, abrir el editor y exportar toman menos de 3
  segundos cada uno para el usuario.
- **SC-005**: El 0 % de los intentos de acceder a datos de otro espacio de trabajo devuelve
  información (verificado con pruebas automatizadas).
- **SC-006**: Ningún cambio confirmado por el usuario en el editor se pierde al recargar la página
  o cerrar el navegador.

## Assumptions

- Los usuarios son analistas o consultores internos; el cliente recibe el Excel, no accede a la
  aplicación en esta feature.
- Cada usuario trabaja solo en su espacio personal; invitar a otros miembros o compartir con el
  cliente queda fuera de alcance (se contempla en features futuras).
- Las reglas de transformación son texto descriptivo para el acuerdo; la herramienta no ejecuta
  transformaciones ni valida datos reales.
- Importar formatos desde archivos (JSON Schema, XSD, CSV de ejemplo, OpenAPI), tablas de
  equivalencia de valores (por ejemplo códigos "A" → "Activo"; prevista como feature 002), comentarios y aprobación del
  cliente, e historial detallado de cambios quedan fuera de alcance de esta feature.
- La interfaz está en español y se usa desde navegadores de escritorio modernos; el uso en móvil
  no es objetivo de esta feature.
- La dirección de la integración es genérica: el analista decide qué sistema es origen y cuál
  destino.
