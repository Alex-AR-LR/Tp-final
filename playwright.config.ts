import { defineConfig } from "@playwright/test";

/**
 * Pruebas funcionales de punta a punta (etapa 6 de la propuesta).
 * Usan el Microsoft Edge instalado en la máquina (channel "msedge").
 * Requieren la base de datos con el seed aplicado: npm run db:up && npm run db:seed
 * Ejecutar con: npm run test:e2e
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    channel: "msedge",
    locale: "es-AR",
    viewport: { width: 1440, height: 900 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "login", testMatch: /login\.setup\.ts/ },
    {
      name: "edge",
      dependencies: ["login"],
      use: { storageState: "e2e/.auth/admin.json" },
    },
  ],
  // Reutiliza `npm run dev` si ya está corriendo; si no, lo inicia.
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/login",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
