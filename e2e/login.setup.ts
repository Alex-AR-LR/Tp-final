import { expect, test as setup } from "@playwright/test";

// Inicia sesión una vez y guarda la cookie para el resto de las pruebas.
setup("iniciar sesión como administrador", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_EMAIL ?? "admin@taller.com");
  await page.getByLabel("Contraseña").fill(process.env.ADMIN_PASSWORD ?? "admin1234");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByRole("heading", { name: "Inicio" })).toBeVisible();
  await page.context().storageState({ path: "e2e/.auth/admin.json" });
});
