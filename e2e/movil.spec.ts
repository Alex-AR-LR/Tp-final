import { expect, test } from "@playwright/test";

// Vista de celular (ancho de un iPhone 14).
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("en celular, el menú lateral se cierra al elegir una opción", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Inicio" })).toBeVisible();

  await page.getByRole("button", { name: "Toggle Sidebar" }).click();
  const menu = page.getByRole("dialog", { name: "Sidebar" });
  await expect(menu).toBeVisible();

  await menu.getByRole("link", { name: "Clientes" }).click();
  await expect(page.getByRole("heading", { name: "Clientes" })).toBeVisible();
  await expect(menu).toBeHidden();
});

test("en celular, las pantallas principales no desbordan horizontalmente", async ({ page }) => {
  for (const ruta of ["/", "/clientes", "/trabajos", "/presupuestos"]) {
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    // Las tablas pueden desplazarse dentro de su tarjeta, pero la página no.
    const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(desborde, `desborde horizontal en ${ruta}`).toBeLessThanOrEqual(0);
  }
});
