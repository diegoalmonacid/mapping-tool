import { describe, expect, it } from "vitest";

import {
  DEV_LOGIN_ALIAS,
  describeAuthError,
  getDevLoginConfig,
  isDevLoginAlias,
} from "./dev-login";

const base = {
  DEV_LOGIN_ENABLED: "true",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_x",
  VERCEL_ENV: "preview",
};

describe("getDevLoginConfig", () => {
  it("se activa en previews con la bandera y la clave de servicio", () => {
    expect(getDevLoginConfig(base)).toEqual({ serviceRoleKey: "sb_secret_x" });
  });

  it("se activa en local (sin VERCEL_ENV)", () => {
    expect(getDevLoginConfig({ ...base, VERCEL_ENV: undefined })).not.toBeNull();
  });

  it("nunca se activa en producción, aunque tenga la bandera", () => {
    expect(getDevLoginConfig({ ...base, VERCEL_ENV: "production" })).toBeNull();
  });

  it.each([undefined, "", "false", "1"])("requiere DEV_LOGIN_ENABLED=true (recibe %s)", (flag) => {
    expect(getDevLoginConfig({ ...base, DEV_LOGIN_ENABLED: flag })).toBeNull();
  });

  it("quita espacios y saltos de línea pegados dentro de la clave", () => {
    expect(
      getDevLoginConfig({ ...base, SUPABASE_SERVICE_ROLE_KEY: " sb_secret_ab\ncd\r\n " }),
    ).toEqual({ serviceRoleKey: "sb_secret_abcd" });
  });

  it("requiere la clave de servicio", () => {
    expect(getDevLoginConfig({ ...base, SUPABASE_SERVICE_ROLE_KEY: " " })).toBeNull();
  });
});

describe("isDevLoginAlias", () => {
  it.each(["admin", " Admin ", "ADMIN"])("reconoce %j", (value) => {
    expect(isDevLoginAlias(value)).toBe(true);
  });

  it.each(["admin@example.com", "administrador", "", null])("ignora %j", (value) => {
    expect(isDevLoginAlias(value)).toBe(false);
  });

  it("expone el alias", () => {
    expect(DEV_LOGIN_ALIAS).toBe("admin");
  });
});

describe("describeAuthError", () => {
  it("oculta la clave y el header Authorization del mensaje", () => {
    const result = describeAuthError({
      name: "AuthRetryableFetchError",
      status: 0,
      message: 'Headers.append: "Bearer sb_secret_AAA\nBBB" is an invalid header value.',
    });
    expect(result.message).not.toMatch(/AAA|BBB/);
    expect(result).toMatchObject({ name: "AuthRetryableFetchError", status: 0 });
  });

  it("conserva mensajes sin secretos", () => {
    expect(describeAuthError({ message: "User already registered" }).message).toBe(
      "User already registered",
    );
  });
});
