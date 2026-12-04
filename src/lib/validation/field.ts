import { z } from "zod";

import { FIELD_DATA_TYPES } from "@/lib/domain/types";

import { optionalText, requiredText, uuid } from "./common";

const checkbox = z.preprocess(
  (value) => value === true || value === "on" || value === "true",
  z.boolean(),
);

const optionalPositiveInt = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) return null;
    if (typeof value === "string") return Number(value.trim());
    return value;
  },
  z
    .number({ error: "Ingresa un número" })
    .int({ error: "Debe ser un número entero" })
    .positive({ error: "Debe ser mayor que 0" })
    .nullable(),
);

/** Campo de un formato (DM § fields; FR-008). */
export const fieldSchema = z.object({
  name: requiredText("El nombre", 200),
  path: requiredText("La ruta", 500),
  dataType: z.enum(FIELD_DATA_TYPES, { error: "Elige un tipo de dato" }),
  isRequired: checkbox,
  maxLength: optionalPositiveInt,
  pattern: optionalText("El formato esperado", 200),
  description: optionalText("La descripción", 2000),
  example: optionalText("El ejemplo", 500),
});

export const createFieldSchema = fieldSchema.extend({ formatId: uuid });
export const updateFieldSchema = fieldSchema.extend({ id: uuid });

export const reorderFieldsSchema = z.object({
  formatId: uuid,
  orderedIds: z
    .array(uuid)
    .max(500)
    .refine((ids) => new Set(ids).size === ids.length, { error: "Hay campos repetidos" }),
});

export type FieldInput = z.infer<typeof fieldSchema>;
