import { expect, test } from "@playwright/test";

test.describe("Acceso al sistema", () => {
  // Estas pruebas necesitan un navegador SIN sesión.
  test.use({ storageState: { cookies: [], origins: [] } });

  test("sin sesión, redirige al login", async ({ page }) => {
    await page.goto("/presupuestos");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText("Acceso exclusivo para el administrador")).toBeVisible();
  });

  test("valida los campos del formulario", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByText("Ingresá un email válido")).toBeVisible();
    await expect(page.getByText("Ingresá la contraseña")).toBeVisible();
  });

  test("rechaza una contraseña incorrecta", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin@taller.com");
    await page.getByLabel("Contraseña").fill("incorrecta");
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByText("Email o contraseña incorrectos")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
