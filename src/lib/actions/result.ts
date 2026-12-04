import { z } from "zod";

/** Resultado estándar de las Server Actions (contracts/server-actions.md). */
export type ActionResult<T = void> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export const NOT_FOUND = "No encontrado";
export const GENERIC_ERROR = "Ocurrió un error inesperado. Intenta de nuevo.";

export function ok(): ActionResult<void>;
export function ok<T>(data: T): ActionResult<T>;
export function ok<T>(data?: T): ActionResult<T | void> {
  return { ok: true, data };
}

export function fail(error: string, fieldErrors?: Record<string, string[]>): ActionResult<never> {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error };
}

/** Agrupa los errores por ruta del campo (`name`, `source.systemName`). */
export function fromZodError(error: z.ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {};
  let formError: string | undefined;
  for (const issue of error.issues) {
    if (issue.path.length === 0) {
      formError ??= issue.message;
      continue;
    }
    const key = issue.path.join(".");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fail(formError ?? "Revisa los datos ingresados", fieldErrors);
}

type PostgrestLikeError = { code?: string; message?: string };

/**
 * Traduce errores de Postgres/PostgREST. RLS y filas inexistentes se reportan igual
 * ("No encontrado") para no revelar datos de otros workspaces.
 */
export function fromDbError(
  error: PostgrestLikeError,
  uniqueField?: { field: string; message: string },
): ActionResult<never> {
  switch (error.code) {
    case "PGRST116": // .single() sin filas
    case "42501": // RLS / privilegios
    case "P0002": // no_data_found lanzado por funciones
    case "22P02": // uuid inválido
      return fail(NOT_FOUND);
    case "23505":
      return uniqueField
        ? fail(uniqueField.message, { [uniqueField.field]: [uniqueField.message] })
        : fail("Ya existe un registro con esos datos");
    default:
      return fail(GENERIC_ERROR);
  }
}
