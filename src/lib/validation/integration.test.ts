import { describe, expect, it } from "vitest";

import { deleteIntegrationSchema, integrationSchema } from "./integration";

const valid = {
  name: "  Pedidos ERP → WMS ",
  clientName: "Cliente X",
  description: "",
  source: { systemName: "ERP del cliente", formatType: "xml" },
  target: { systemName: "Nuestro WMS", formatType: "json" },
};

describe("integrationSchema", () => {
  it("acepta datos válidos, recorta espacios y convierte la descripción vacía en null", () => {
    const result = integrationSchema.parse(valid);
    expect(result.name).toBe("Pedidos ERP → WMS");
    expect(result.description).toBeNull();
    expect(result.source).toEqual({ systemName: "ERP del cliente", formatType: "xml" });
  });

  it("exige nombre y cliente", () => {
    const result = integrationSchema.safeParse({ ...valid, name: "   ", clientName: "" });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join("."));
    expect(paths).toContain("name");
    expect(paths).toContain("clientName");
  });

  it("limita el nombre a 150 caracteres y la descripción a 2000", () => {
    expect(integrationSchema.safeParse({ ...valid, name: "x".repeat(150) }).success).toBe(true);
    expect(integrationSchema.safeParse({ ...valid, name: "x".repeat(151) }).success).toBe(false);
    expect(integrationSchema.safeParse({ ...valid, description: "x".repeat(2001) }).success).toBe(
      false,
    );
  });

  it("exige el nombre del sistema y un tipo de formato conocido", () => {
    const result = integrationSchema.safeParse({
      ...valid,
      source: { systemName: "", formatType: "yaml" },
    });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["source.systemName", "source.formatType"]));
  });
});

describe("deleteIntegrationSchema", () => {
  it("exige un uuid y el nombre de confirmación", () => {
    expect(
      deleteIntegrationSchema.safeParse({
        id: "8f14e45f-ceea-467a-9575-3b1a6c1e1f00",
        confirmName: "Pedidos",
      }).success,
    ).toBe(true);
    expect(deleteIntegrationSchema.safeParse({ id: "x", confirmName: "Pedidos" }).success).toBe(
      false,
    );
  });
});
