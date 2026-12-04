import { z } from "zod";

/** Texto obligatorio, recortado, con largo máximo. */
export function requiredText(label: string, max: number) {
  return z
    .string({ error: `${label} es obligatorio` })
    .trim()
    .min(1, { error: `${label} es obligatorio` })
    .max(max, { error: `${label} admite como máximo ${max} caracteres` });
}

/** Texto opcional: vacío o ausente se guarda como null. */
export function optionalText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, { error: `${label} admite como máximo ${max} caracteres` })
    .nullish()
    .transform((value) => (value ? value : null));
}

export const uuid = z.uuid({ error: "Identificador inválido" });
