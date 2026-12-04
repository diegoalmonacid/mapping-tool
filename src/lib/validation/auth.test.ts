import { describe, expect, it } from "vitest";

import { magicLinkSchema } from "./auth";

describe("magicLinkSchema", () => {
  it("acepta un email válido y lo normaliza", () => {
    const result = magicLinkSchema.safeParse({ email: "  Ana@Example.com " });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("ana@example.com");
  });

  it.each(["", "ana", "ana@", "@example.com"])("rechaza %j", (email) => {
    const result = magicLinkSchema.safeParse({ email });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Ingresa un email válido");
  });
});
