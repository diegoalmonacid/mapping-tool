import type { FieldDataType, FormatSide, FormatType, IntegrationStatus } from "./types";

/** Etiquetas en español para la UI y el Excel (DM § Enums). */
export const INTEGRATION_STATUS_LABELS: Record<IntegrationStatus, string> = {
  draft: "Borrador",
  in_review: "En revisión",
  agreed: "Acordado",
};

export const FORMAT_SIDE_LABELS: Record<FormatSide, string> = {
  source: "Origen",
  target: "Destino",
};

export const FORMAT_TYPE_LABELS: Record<FormatType, string> = {
  json: "JSON",
  xml: "XML",
  csv: "CSV",
  fixed_width: "Texto de ancho fijo",
  excel: "Excel",
  other: "Otro",
};

export const FIELD_DATA_TYPE_LABELS: Record<FieldDataType, string> = {
  string: "Texto",
  integer: "Número entero",
  decimal: "Número decimal",
  date: "Fecha",
  datetime: "Fecha-hora",
  boolean: "Booleano",
  object: "Objeto",
  array: "Lista",
};
