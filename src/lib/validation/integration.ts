import { z } from "zod";

import { FORMAT_TYPES } from "@/lib/domain/types";

import { optionalText, requiredText, uuid } from "./common";

const formatSchema = z.object({
  systemName: requiredText("El nombre del sistema", 150),
  formatType: z.enum(FORMAT_TYPES, { error: "Elige un tipo de formato" }),
});

/** Alta y edición de integraciones (DM § integrations, § formats; SA § Integraciones). */
export const integrationSchema = z.object({
  name: requiredText("El nombre", 150),
  clientName: requiredText("El cliente", 150),
  description: optionalText("La descripción", 2000),
  source: formatSchema,
  target: formatSchema,
});

export const updateIntegrationSchema = integrationSchema.extend({ id: uuid });

export const deleteIntegrationSchema = z.object({
  id: uuid,
  confirmName: z.string(),
});

export type IntegrationInput = z.infer<typeof integrationSchema>;
