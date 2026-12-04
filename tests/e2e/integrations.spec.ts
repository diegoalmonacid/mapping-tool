import { expect, test } from "@playwright/test";

import { signInAsNewUser } from "./support/auth";
import { createIntegration } from "./support/integrations";

test.describe("integraciones", () => {
  test("crear, buscar, editar y eliminar una integración", async ({ page }) => {
    await signInAsNewUser(page, "integrations");
    await expect(page.getByText("Todavía no tienes integraciones.")).toBeVisible();

    await page.getByRole("link", { name: "Nueva integración" }).first().click();
    await expect(page).toHaveURL(/\/integrations\/new$/);

    // Validación: nombre y cliente obligatorios
    await page.getByRole("button", { name: "Crear integración" }).click();
    await expect(page.getByText("El nombre es obligatorio")).toBeVisible();
    await expect(page.getByText("El cliente es obligatorio")).toBeVisible();

    await createIntegration(page, {
      name: "Pedidos ERP → WMS",
      clientName: "Logística Ñandú",
      description: "Pedidos de venta diarios",
      source: { systemName: "SAP del cliente", formatType: "XML" },
      target: { systemName: "Nuestro WMS", formatType: "JSON" },
    });
    await expect(page.getByText("Borrador")).toBeVisible();
    await expect(page.getByText("SAP del cliente")).toBeVisible();
    await expect(page.getByText("Nuestro WMS")).toBeVisible();

    await createIntegration(page, { name: "Facturas", clientName: "Cliente X" });

    // Listado
    await page.getByRole("link", { name: "Mapping Tool" }).click();
    const rows = page.getByRole("row");
    await expect(rows.filter({ hasText: "Pedidos ERP → WMS" })).toContainText("Borrador");
    await expect(rows.filter({ hasText: "Facturas" })).toBeVisible();

    // Búsqueda por cliente, sin acentos
    await page.getByRole("searchbox", { name: "Buscar" }).fill("nandu");
    await page.getByRole("searchbox", { name: "Buscar" }).press("Enter");
    await expect(page).toHaveURL(/q=nandu/);
    await expect(rows.filter({ hasText: "Pedidos ERP → WMS" })).toBeVisible();
    await expect(rows.filter({ hasText: "Facturas" })).toHaveCount(0);

    // Editar
    await page.getByRole("link", { name: "Pedidos ERP → WMS" }).click();
    await page.getByRole("link", { name: "Editar" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Pedidos v2");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Pedidos v2" })).toBeVisible();

    // Eliminar con confirmación por nombre
    await page.getByRole("button", { name: "Eliminar" }).click();
    const dialog = page.getByRole("alertdialog");
    await dialog.getByLabel("Nombre de la integración").fill("otro nombre");
    await dialog.getByRole("button", { name: "Eliminar integración" }).click();
    await expect(dialog.getByText("El nombre no coincide")).toBeVisible();
    await dialog.getByLabel("Nombre de la integración").fill("Pedidos v2");
    await dialog.getByRole("button", { name: "Eliminar integración" }).click();

    await expect(page).toHaveURL(/\/integrations$/);
    await expect(page.getByRole("row").filter({ hasText: "Pedidos v2" })).toHaveCount(0);
    await expect(page.getByRole("row").filter({ hasText: "Facturas" })).toBeVisible();
  });
});
