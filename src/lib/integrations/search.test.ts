import { describe, expect, it } from "vitest";

import { filterIntegrations } from "./search";

const items = [
  { name: "Pedidos ERP → WMS", client_name: "Logística Ñandú" },
  { name: "Facturas", client_name: "Cliente X" },
];

describe("filterIntegrations", () => {
  it("devuelve todo con búsqueda vacía", () => {
    expect(filterIntegrations(items, "  ")).toHaveLength(2);
    expect(filterIntegrations(items, undefined)).toHaveLength(2);
  });

  it("busca por nombre o cliente sin distinguir mayúsculas ni acentos", () => {
    expect(filterIntegrations(items, "pedidos")).toEqual([items[0]]);
    expect(filterIntegrations(items, "logistica nandu")).toEqual([items[0]]);
    expect(filterIntegrations(items, "cliente x")).toEqual([items[1]]);
  });

  it("no encuentra nada si no coincide", () => {
    expect(filterIntegrations(items, "nómina")).toEqual([]);
  });
});
