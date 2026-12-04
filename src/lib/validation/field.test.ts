import { describe, expect, it } from "vitest";

import { fieldSchema, reorderFieldsSchema } from "./field";

const valid = {
  name: "Id del cliente",
  path: " pedido.cliente.id ",
  dataType: "string",
  isRequired: "on",
  maxLength: "20",
  pattern: "",
  description: "",
  example: "C-001",
};

describe("fieldSchema", () => {
  it("normaliza los valores del formulario", () => {
    expect(fieldSchema.parse(valid)).toEqual({
      name: "Id del cliente",
      path: "pedido.cliente.id",
      dataType: "string",
      isRequired: true,
      maxLength: 20,
      pattern: null,
      description: null,
      example: "C-001",
    });
  });

  it("trata la casilla sin marcar y el largo vacío como no obligatorio y sin largo", () => {
    const result = fieldSchema.parse({ ...valid, isRequired: null, maxLength: "" });
    expect(result.isRequired).toBe(false);
    expect(result.maxLength).toBeNull();
  });

  it("acepta booleanos y números directamente", () => {
    const result = fieldSchema.parse({ ...valid, isRequired: false, maxLength: 5 });
    expect(result.isRequired).toBe(false);
    expect(result.maxLength).toBe(5);
  });

  it("exige nombre y ruta", () => {
    const result = fieldSchema.safeParse({ ...valid, name: "", path: "  " });
    const paths = result.error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["name", "path"]));
  });

  it.each(["0", "-3", "2.5", "abc"])("rechaza el largo máximo %s", (maxLength) => {
    const result = fieldSchema.safeParse({ ...valid, maxLength });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["maxLength"]);
  });

  it("rechaza tipos de dato desconocidos", () => {
    expect(fieldSchema.safeParse({ ...valid, dataType: "money" }).success).toBe(false);
  });

  it("respeta los límites del modelo de datos", () => {
    expect(fieldSchema.safeParse({ ...valid, name: "x".repeat(201) }).success).toBe(false);
    expect(fieldSchema.safeParse({ ...valid, path: "x".repeat(501) }).success).toBe(false);
    expect(fieldSchema.safeParse({ ...valid, pattern: "x".repeat(201) }).success).toBe(false);
    expect(fieldSchema.safeParse({ ...valid, example: "x".repeat(501) }).success).toBe(false);
    expect(fieldSchema.safeParse({ ...valid, description: "x".repeat(2001) }).success).toBe(false);
  });
});

describe("reorderFieldsSchema", () => {
  const id = "8f14e45f-ceea-467a-9575-3b1a6c1e1f00";
  const other = "c9f0f895-fb98-4b91-8f7a-1c2b3d4e5f60";

  it("acepta una lista de ids", () => {
    expect(reorderFieldsSchema.safeParse({ formatId: id, orderedIds: [other, id] }).success).toBe(
      true,
    );
  });

  it("rechaza ids repetidos", () => {
    expect(reorderFieldsSchema.safeParse({ formatId: id, orderedIds: [id, id] }).success).toBe(
      false,
    );
  });
});
