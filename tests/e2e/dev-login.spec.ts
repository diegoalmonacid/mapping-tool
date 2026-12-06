import { expect, test } from "@playwright/test";

// Requiere DEV_LOGIN_ENABLED=true y SUPABASE_SERVICE_ROLE_KEY (el job e2e del CI los define).
test.describe("ingreso rápido de pruebas", () => {
  test.skip(process.env.DEV_LOGIN_ENABLED !== "true", "ingreso rápido desactivado");

  test("el botón entra sin correo", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Entrar como admin (pruebas)" }).click();
    await expect(page).toHaveURL(/\/integrations$/);
    await expect(page.getByText("admin@mapping-tool.test")).toBeVisible();
  });

  test("escribir «admin» como email también entra", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin");
    await page.getByRole("button", { name: "Enviar enlace" }).click();
    await expect(page).toHaveURL(/\/integrations$/);
    await expect(page.getByText("admin@mapping-tool.test")).toBeVisible();
  });
});
