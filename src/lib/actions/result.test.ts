import { describe, expect, it } from "vitest";
import { z } from "zod";

import { GENERIC_ERROR, NOT_FOUND, fail, fromDbError, fromZodError, ok } from "./result";

describe("ActionResult helpers", () => {
  it("ok envuelve datos", () => {
    expect(ok({ id: "1" })).toEqual({ ok: true, data: { id: "1" } });
  });

  it("fail sin fieldErrors no agrega la clave", () => {
    expect(fail("x")).toEqual({ ok: false, error: "x" });
  });

  it("fromZodError agrupa errores por campo", () => {
    const schema = z.object({ name: z.string().min(1, "Requerido") });
    const parsed = schema.safeParse({ name: "" });
    expect(parsed.success).toBe(false);
    const result = fromZodError(parsed.error!);
    expect(result).toEqual({
      ok: false,
      error: "Revisa los datos ingresados",
      fieldErrors: { name: ["Requerido"] },
    });
  });

  it("fromZodError usa la ruta completa para objetos anidados", () => {
    const schema = z.object({ source: z.object({ systemName: z.string().min(1, "Requerido") }) });
    const parsed = schema.safeParse({ source: { systemName: "" } });
    expect(fromZodError(parsed.error!)).toMatchObject({
      fieldErrors: { "source.systemName": ["Requerido"] },
    });
  });

  it.each(["PGRST116", "42501", "P0002", "22P02"])(
    "fromDbError(%s) no revela existencia",
    (code) => {
      expect(fromDbError({ code })).toEqual({ ok: false, error: NOT_FOUND });
    },
  );

  it("fromDbError(23505) asigna el error al campo único", () => {
    expect(fromDbError({ code: "23505" }, { field: "path", message: "La ruta ya existe" })).toEqual(
      { ok: false, error: "La ruta ya existe", fieldErrors: { path: ["La ruta ya existe"] } },
    );
  });

  it("fromDbError desconocido devuelve error genérico", () => {
    expect(fromDbError({ code: "XX000" })).toEqual({ ok: false, error: GENERIC_ERROR });
  });
});
