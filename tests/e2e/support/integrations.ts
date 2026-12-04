import { expect, type Page } from "@playwright/test";

type NewIntegration = {
  name: string;
  clientName: string;
  description?: string;
  source?: { systemName: string; formatType: string };
  target?: { systemName: string; formatType: string };
};

/** Crea una integración desde la UI y deja la página en su detalle. Devuelve la URL. */
export async function createIntegration(page: Page, data: NewIntegration): Promise<string> {
  await page.goto("/integrations/new");
  await page.getByLabel("Nombre", { exact: true }).fill(data.name);
  await page.getByLabel("Cliente").fill(data.clientName);
  if (data.description) await page.getByLabel("Descripción").fill(data.description);

  const source = page.getByRole("group", { name: "Sistema de origen" });
  await source.getByLabel("Nombre del sistema").fill(data.source?.systemName ?? "ERP del cliente");
  await source.getByLabel("Tipo de formato").selectOption(data.source?.formatType ?? "XML");

  const target = page.getByRole("group", { name: "Sistema de destino" });
  await target.getByLabel("Nombre del sistema").fill(data.target?.systemName ?? "Nuestro WMS");
  await target.getByLabel("Tipo de formato").selectOption(data.target?.formatType ?? "JSON");

  await page.getByRole("button", { name: "Crear integración" }).click();
  await expect(page.getByRole("heading", { level: 1, name: data.name })).toBeVisible();
  await expect(page).toHaveURL(/\/integrations\/[0-9a-f-]{36}$/);
  return page.url();
}

type NewField = {
  name: string;
  path: string;
  dataType?: string;
  isRequired?: boolean;
  maxLength?: string;
};

/** Agrega un campo desde el diálogo del editor de campos. */
export async function addField(page: Page, field: NewField): Promise<void> {
  await page.getByRole("button", { name: "Agregar campo" }).click();
  const dialog = page.getByRole("dialog", { name: "Agregar campo" });
  await dialog.getByLabel("Nombre", { exact: true }).fill(field.name);
  await dialog.getByLabel("Ruta").fill(field.path);
  if (field.dataType) await dialog.getByLabel("Tipo de dato").selectOption(field.dataType);
  if (field.isRequired) await dialog.getByLabel("Obligatorio").check();
  if (field.maxLength) await dialog.getByLabel("Largo máximo").fill(field.maxLength);
  await dialog.getByRole("button", { name: "Guardar campo" }).click();
}
