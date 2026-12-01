import { expect, test, type Page } from "@playwright/test";

// Sufijo único para no chocar con datos de corridas anteriores.
const sufijo = Date.now().toString().slice(-6);
const cliente = `Cliente E2E ${sufijo}`;
const material = `Material E2E ${sufijo}`;

/** Elige una opción de un SelectorBusqueda (combobox con búsqueda). */
async function elegir(page: Page, combobox: ReturnType<Page["getByRole"]>, texto: string) {
  await combobox.click();
  await page.getByPlaceholder("Buscar…", { exact: true }).filter({ visible: true }).fill(texto);
  await page.getByRole("option", { name: new RegExp(texto) }).first().click();
}

const fila = (page: Page, texto: string | RegExp) => page.getByRole("row", { name: texto });

test.describe.configure({ mode: "serial" });

test("ABM de clientes con validación", async ({ page }) => {
  await page.goto("/clientes");
  await page.getByRole("button", { name: "Nuevo cliente" }).first().click();

  const dialogo = page.getByRole("dialog");
  await dialogo.getByLabel("Nombre").fill(cliente);
  await dialogo.getByLabel("Teléfono").fill("381 400-0000");
  await dialogo.getByLabel("Email").fill("no-es-un-email");
  await dialogo.getByRole("button", { name: "Guardar" }).click();
  await expect(dialogo.getByText("Ingresá un email válido")).toBeVisible();

  await dialogo.getByLabel("Email").fill("e2e@prueba.com");
  await dialogo.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Cliente creado")).toBeVisible();
  await expect(fila(page, new RegExp(cliente))).toBeVisible();

  // Edición
  await fila(page, new RegExp(cliente)).getByRole("button", { name: "Acciones" }).click();
  await page.getByRole("menuitem", { name: "Editar" }).click();
  await expect(page.getByRole("dialog").getByLabel("Nombre")).toHaveValue(cliente);
  await page.getByRole("dialog").getByLabel("Teléfono").fill("381 499-9999");
  await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Cliente actualizado")).toBeVisible();
  await expect(fila(page, new RegExp(cliente))).toContainText("381 499-9999");

  // Búsqueda
  await page.getByPlaceholder(/Buscar por nombre/).fill(`E2E ${sufijo}`);
  await expect(page.getByRole("row")).toHaveCount(2); // encabezado + 1 resultado
});

test("ABM de materiales", async ({ page }) => {
  await page.goto("/materiales");
  await page.getByRole("button", { name: "Nuevo material" }).first().click();
  const dialogo = page.getByRole("dialog");
  await dialogo.getByLabel("Nombre").fill(material);
  await dialogo.getByLabel("Unidad de medida").fill("m");
  await dialogo.getByRole("button", { name: "Guardar" }).click();
  await expect(dialogo.getByText("El precio de referencia es obligatorio")).toBeVisible();

  await dialogo.getByLabel("Precio de referencia").fill("1500");
  await dialogo.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Material creado")).toBeVisible();
  await expect(fila(page, new RegExp(material))).toContainText("1.500,00");

  // Baja
  await fila(page, new RegExp(material)).getByRole("button", { name: "Acciones" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText("Material eliminado")).toBeVisible();
  await expect(fila(page, new RegExp(material))).toHaveCount(0);
});

test("trabajo → presupuesto → estado → alternativa → historial → impresión", async ({ page }) => {
  // 1) Registrar trabajo
  await page.goto("/trabajos");
  await page.getByRole("button", { name: "Nuevo trabajo" }).first().click();
  const dialogo = page.getByRole("dialog");
  await elegir(page, dialogo.getByLabel("Cliente"), cliente);
  await dialogo.getByLabel("Descripción del trabajo").fill(`Eje roscado de prueba ${sufijo}`);
  await dialogo.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/\/trabajos\/\d+$/);
  await expect(page.getByRole("heading", { name: /Trabajo #\d+/ })).toBeVisible();
  const urlTrabajo = page.url();

  // 2) Nuevo presupuesto: validación de presupuesto vacío
  await page.getByRole("link", { name: "Nuevo presupuesto" }).first().click();
  await expect(page.getByRole("heading", { name: /Alternativa 1/ })).toBeVisible();
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();
  await expect(page.getByText("Agregá al menos un material u operación")).toBeVisible();

  // Material: precio precargado desde el catálogo
  await page.getByRole("button", { name: "Agregar material" }).click();
  await elegir(page, page.getByRole("combobox", { name: "Material" }), "SAE 1045");
  await expect(page.getByLabel("Precio unitario")).toHaveValue("18500");
  await page.getByLabel("Cantidad").fill("2");
  const filaMaterial = page.getByRole("row").filter({ has: page.getByLabel("Cantidad") });
  await expect(filaMaterial).toContainText("37.000,00");
  // Al precargar el precio, no debe quedar el error del intento de guardado anterior.
  await expect(filaMaterial.getByText("El precio unitario es obligatorio")).toHaveCount(0);

  // Operación con máquina
  await page.getByRole("button", { name: "Agregar operación" }).click();
  await elegir(page, page.getByLabel("Operación", { exact: true }), "Cilindrado");
  await expect(page.getByLabel("Tarifa aplicada")).toHaveValue("12000");
  await expect(page.getByText("La tarifa es obligatorio")).toHaveCount(0);
  await page.getByLabel("Tiempo estimado").fill("1.5");
  await page.getByRole("button", { name: "Agregar máquina" }).click();
  await elegir(page, page.getByRole("combobox", { name: "Máquina" }), "Torno paralelo");
  await expect(page.getByLabel("Tiempo de uso")).toHaveValue("1.5");

  // Total en vivo: 2 × 18.500 + 1,5 h × 12.000 = 55.000
  await expect(page.getByText("Resumen").locator("..").locator("..")).toContainText("55.000,00");
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();

  // 3) Detalle guardado
  await expect(page).toHaveURL(/\/presupuestos\/\d+$/);
  await expect(page.getByText("Presupuesto creado")).toBeVisible();
  await expect(page.getByText("Torno paralelo (1,5 h)")).toBeVisible();
  await expect(page.getByRole("main")).toContainText("55.000,00");
  const idPresupuesto = page.url().split("/").pop();

  // 4) Cambiar estado
  await page.getByRole("combobox", { name: "Estado del presupuesto" }).click();
  await page.getByRole("option", { name: "Aceptado" }).click();
  await expect(page.getByText("Estado: Aceptado")).toBeVisible();

  // 5) Duplicar como alternativa y modificarla: 3 × 18.500 + 18.000 = 73.500
  await page.getByRole("button", { name: "Duplicar" }).click();
  await expect(page).toHaveURL(/\/presupuestos\/\d+\/editar$/);
  await expect(page.getByRole("heading", { name: /Alternativa 2/ })).toBeVisible();
  // Next.js conserva oculta la página anterior (para volver atrás al instante): se filtra lo visible.
  await page.getByLabel("Cantidad").filter({ visible: true }).fill("3");
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();
  await expect(page.getByText("Presupuesto actualizado")).toBeVisible();
  await expect(page.getByRole("main")).toContainText("73.500,00");

  // 6) El trabajo muestra ambas alternativas
  await page.goto(urlTrabajo);
  await expect(page.getByRole("row", { name: /Alternativa 1/ })).toContainText("Aceptado");
  await expect(page.getByRole("row", { name: /Alternativa 2/ })).toContainText("Pendiente");

  // 7) Historial filtrado por estado y búsqueda
  await page.goto("/presupuestos");
  await page.getByRole("tab", { name: /Aceptados/ }).click();
  await expect(page).toHaveURL(/estado=ACEPTADO/);
  await page.getByPlaceholder(/Buscar por cliente/).fill(cliente);
  await expect(page).toHaveURL(/q=/);
  await expect(page.getByRole("row", { name: new RegExp(`#${idPresupuesto}`) })).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(2);

  // 8) Vista imprimible: sin información interna de máquinas
  await page.goto(`/imprimir/${idPresupuesto}`);
  await expect(page.getByText(`Presupuesto N.º ${idPresupuesto}`)).toBeVisible();
  await expect(page.getByText("55.000,00").first()).toBeVisible();
  await expect(page.getByText("Torno paralelo")).toHaveCount(0);

  // 9) Un material usado en presupuestos no se puede eliminar
  await page.goto("/materiales");
  await fila(page, /SAE 1045/).getByRole("button", { name: "Acciones" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText("se usa en presupuestos")).toBeVisible();
  await expect(fila(page, /SAE 1045/)).toBeVisible();
});
