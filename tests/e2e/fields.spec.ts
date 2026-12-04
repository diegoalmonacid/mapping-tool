import { expect, test } from "@playwright/test";

import { signInAsNewUser } from "./support/auth";
import { addField, createIntegration } from "./support/integrations";

test.describe("campos de un formato", () => {
  test("agregar, editar, reordenar y eliminar campos", async ({ page }) => {
    await signInAsNewUser(page, "fields");
    await createIntegration(page, { name: "Pedidos", clientName: "Cliente X" });

    await page.getByRole("link", { name: "Campos de destino" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Campos de destino" })).toBeVisible();
    await expect(page.getByText("Este formato todavía no tiene campos.")).toBeVisible();

    await addField(page, {
      name: "Id cliente",
      path: "pedido.cliente.id",
      isRequired: true,
      maxLength: "20",
    });
    await addField(page, { name: "Fecha", path: "pedido.fecha", dataType: "Fecha" });
    await addField(page, { name: "Total", path: "pedido.total", dataType: "Número decimal" });

    const body = page.getByRole("rowgroup").nth(1);
    await expect(body.getByRole("row")).toHaveCount(3);
    await expect(body.getByRole("row").nth(0)).toContainText("pedido.cliente.id");
    await expect(body.getByRole("row").nth(0)).toContainText("Sí");
    await expect(body.getByRole("row").nth(2)).toContainText("Número decimal");

    // Ruta duplicada
    await page.getByRole("button", { name: "Agregar campo" }).click();
    const dialog = page.getByRole("dialog", { name: "Agregar campo" });
    await dialog.getByLabel("Nombre", { exact: true }).fill("Otro");
    await dialog.getByLabel("Ruta").fill("pedido.cliente.id");
    await dialog.getByRole("button", { name: "Guardar campo" }).click();
    await expect(dialog.getByText("Ya existe un campo con esa ruta en este formato")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Editar
    await page.getByRole("button", { name: "Editar Fecha" }).click();
    const editDialog = page.getByRole("dialog", { name: "Editar campo" });
    await editDialog.getByLabel("Nombre", { exact: true }).fill("Fecha del pedido");
    await editDialog.getByRole("button", { name: "Guardar campo" }).click();
    await expect(editDialog).toBeHidden();
    await expect(body.getByRole("row").nth(1)).toContainText("Fecha del pedido");

    // Reordenar: subir "Total" al primer lugar
    await page.getByRole("button", { name: "Subir Total" }).click();
    await expect(body.getByRole("row").nth(1)).toContainText("Total");
    await page.getByRole("button", { name: "Subir Total" }).click();
    await expect(body.getByRole("row").nth(0)).toContainText("Total");

    // Eliminar
    await page.getByRole("button", { name: "Eliminar Id cliente" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar campo" }).click();
    await expect(body.getByRole("row")).toHaveCount(2);

    // Persiste al recargar
    await page.reload();
    await expect(body.getByRole("row")).toHaveCount(2);
    await expect(body.getByRole("row").nth(0)).toContainText("Total");
    await expect(body.getByRole("row").nth(1)).toContainText("Fecha del pedido");
  });

  test("una integración de otro usuario no se encuentra", async ({ page, browser }) => {
    await signInAsNewUser(page, "owner");
    const url = await createIntegration(page, { name: "Privada", clientName: "Cliente X" });

    const otherContext = await browser.newContext();
    const other = await otherContext.newPage();
    await signInAsNewUser(other, "intruder");
    await other.goto(url);
    await expect(other.getByRole("heading", { name: "No encontrado" })).toBeVisible();
    await other.goto(`${url}/formats/source`);
    await expect(other.getByRole("heading", { name: "No encontrado" })).toBeVisible();
    await otherContext.close();
  });
});
