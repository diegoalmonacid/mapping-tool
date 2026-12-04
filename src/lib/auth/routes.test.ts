import { describe, expect, it } from "vitest";

import { HOME_PATH, isPublicPath, safeNextPath } from "./routes";

describe("isPublicPath", () => {
  it.each(["/login", "/auth/confirm"])("%s es pública", (path) => {
    expect(isPublicPath(path)).toBe(true);
  });

  it.each(["/", "/integrations", "/integrations/1", "/loginx", "/authors"])(
    "%s requiere sesión",
    (path) => {
      expect(isPublicPath(path)).toBe(false);
    },
  );
});

describe("safeNextPath", () => {
  it("acepta rutas internas", () => {
    expect(safeNextPath("/integrations/abc")).toBe("/integrations/abc");
  });

  it.each([null, undefined, "", "https://evil.com", "//evil.com", "/\\evil.com", "integrations"])(
    "reemplaza %j por la ruta de inicio",
    (next) => {
      expect(safeNextPath(next)).toBe(HOME_PATH);
    },
  );
});
