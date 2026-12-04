import { expect, type Page } from "@playwright/test";

import { getMagicLink, uniqueEmail } from "./mailpit";

/** Inicia sesión con un usuario nuevo vía magic link y deja la página en /integrations. */
export async function signInAsNewUser(page: Page, prefix?: string): Promise<string> {
  const email = uniqueEmail(prefix);
  const since = new Date(Date.now() - 1000);
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Enviar enlace" }).click();
  await expect(page.getByText("Revisa tu correo")).toBeVisible();
  const link = await getMagicLink(email, since);
  await page.goto(link);
  await expect(page).toHaveURL(/\/integrations$/);
  return email;
}
