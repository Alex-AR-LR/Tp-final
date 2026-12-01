import { test } from "@playwright/test";

// Capturas de pantalla de las vistas principales en modo claro y oscuro,
// útiles para revisar el diseño y para la documentación del proyecto.
// Se guardan en test-results/capturas (o en la carpeta indicada por CAPTURAS_DIR).
const carpeta = process.env.CAPTURAS_DIR ?? "test-results/capturas";

const vistas = [
  ["inicio", "/"],
  ["clientes", "/clientes"],
  ["materiales", "/materiales"],
  ["trabajos", "/trabajos"],
  ["presupuestos", "/presupuestos"],
] as const;

for (const tema of ["light", "dark"] as const) {
  test.describe(`capturas ${tema}`, () => {
    test.use({ colorScheme: tema });

    for (const [nombre, ruta] of vistas) {
      test(nombre, async ({ page }) => {
        await page.goto(ruta);
        await page.waitForLoadState("networkidle");
        await page.screenshot({ path: `${carpeta}/${tema}-${nombre}.png`, fullPage: true });
      });
    }

    test("detalle, editor e impresión del último presupuesto", async ({ page }) => {
      await page.goto("/presupuestos");
      const enlace = page.getByRole("link", { name: /^#\d+$/ }).first();
      const id = (await enlace.textContent())!.replace("#", "");

      await page.goto(`/presupuestos/${id}`);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `${carpeta}/${tema}-presupuesto-detalle.png`, fullPage: true });

      await page.goto(`/presupuestos/${id}/editar`);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `${carpeta}/${tema}-presupuesto-editor.png`, fullPage: true });

      await page.goto(`/imprimir/${id}`);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `${carpeta}/${tema}-imprimir.png`, fullPage: true });
    });
  });
}
