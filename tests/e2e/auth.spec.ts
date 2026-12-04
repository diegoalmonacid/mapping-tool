import { expect, test } from "@playwright/test";

import { signInAsNewUser } from "./support/auth";

test.describe("autenticación", () => {
  test("sin sesión, las rutas protegidas redirigen a /login", async ({ page }) => {
    await page.goto("/integrations");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Entrar a Mapping Tool" })).toBeVisible();
  });

  test("la raíz sin sesión lleva a /login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("email inválido muestra error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("no-es-un-email");
    await page.getByRole("button", { name: "Enviar enlace" }).click();
    await expect(page.getByText("Ingresa un email válido")).toBeVisible();
  });

  test("login con magic link, ver email en el header y cerrar sesión", async ({ page }) => {
    const email = await signInAsNewUser(page, "login");
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Integraciones" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/integrations");
    await expect(page).toHaveURL(/\/login/);
  });

  test("enlace inválido vuelve a /login con mensaje", async ({ page }) => {
    await page.goto("/auth/confirm?token_hash=invalido&type=email");
    await expect(page).toHaveURL(/\/login\?error=/);
    await expect(page.getByText("El enlace no es válido o expiró")).toBeVisible();
  });
});
