# Sistema de Gestión de Presupuestos para Taller de Tornería

Proyecto Final Integrador — Universidad Tecnológica Nacional — Grupo 17
Integrantes: Flores Alexander Exequiel, Gramajo Matías Benjamín

Aplicación web privada para elaborar, calcular y consultar presupuestos de trabajos de tornería.
Centraliza la información de clientes, trabajos, materiales, operaciones y máquinas.

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Lenguaje | TypeScript |
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Interfaz | Tailwind CSS 4 + shadcn/ui |
| Base de datos | PostgreSQL 17 |
| ORM | Prisma 7 |
| Validación | Zod 4 (+ React Hook Form) |
| Autenticación | Auth.js (NextAuth v5), credenciales con contraseña hasheada (bcrypt) |
| Pruebas | Vitest |
| Contenedores | Docker / Docker Compose |

---

## Opción A — Ejecutar con Docker (recomendado para la corrección)

Requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
docker compose -f docker-compose.prod.yml up --build
```

Al iniciar, el contenedor aplica las migraciones, crea el usuario administrador, carga datos de ejemplo
(materiales, operaciones y máquinas) y levanta la aplicación.

- Abrir **http://localhost:3000**
- Usuario: **admin@taller.com** — Contraseña: **admin1234**

Para detenerlo: `Ctrl + C` y luego `docker compose -f docker-compose.prod.yml down`
(agregar `-v` para borrar también los datos).

> Si el puerto 3000 está ocupado: `APP_PORT=3005 docker compose -f docker-compose.prod.yml up --build`.

## Opción B — Ejecutar sin Docker

Requisitos: Node.js 22 o superior y un servidor PostgreSQL local.

1. Crear una base de datos vacía (por ejemplo `torneria`).
2. Copiar `.env.example` a `.env` y ajustar `DATABASE_URL` con el usuario, contraseña, puerto y base de datos
   locales. Cambiar `AUTH_SECRET` por un valor aleatorio (`npx auth secret` u `openssl rand -base64 32`).
3. Ejecutar:

```bash
npm install          # instala dependencias y genera el cliente de Prisma
npm run db:deploy    # crea las tablas
npm run db:seed      # crea el administrador y datos de ejemplo
npm run build
npm start            # http://localhost:3000
```

---

## Entorno de desarrollo

PostgreSQL corre en Docker y Next.js en la máquina local (recarga instantánea al editar).

```bash
cp .env.example .env   # la primera vez (y generar un AUTH_SECRET)
npm install
npm run db:up          # levanta PostgreSQL en el puerto 5433
npm run db:migrate     # aplica migraciones
npm run db:seed        # administrador + datos de ejemplo
npm run dev            # http://localhost:3000
```

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y ejecución de producción |
| `npm run lint` | Análisis estático (ESLint) |
| `npm test` | Pruebas unitarias de los cálculos (Vitest) |
| `npm run test:e2e` | Pruebas funcionales de punta a punta en Microsoft Edge (Playwright) |
| `npm run db:up` / `db:down` | Inicia / detiene PostgreSQL en Docker |
| `npm run db:migrate` | Crea y aplica migraciones al modificar `prisma/schema.prisma` |
| `npm run db:deploy` | Aplica migraciones existentes (sin crear nuevas) |
| `npm run db:seed` | Crea/actualiza el administrador y carga datos de ejemplo |
| `npm run db:studio` | Explorador visual de la base de datos (Prisma Studio) |
| `npm run docker:prod` | Levanta la aplicación completa en Docker |

> El puerto de PostgreSQL de desarrollo es **5433** (no 5432) para no chocar con otra instalación de PostgreSQL.

---

## Funcionalidades (por etapa de la propuesta)

| Etapa | Funcionalidad |
| --- | --- |
| 1. Estructura y acceso | Navegación lateral, inicio con resumen, login del administrador, rutas protegidas |
| 2. Gestión de información | ABM de clientes, materiales (precio de referencia), operaciones (tarifa por hora) y máquinas |
| 3. Gestión de trabajos | Registro de trabajos por cliente, detalle con sus presupuestos |
| 4. Elaboración de presupuestos | Editor con materiales, operaciones y máquinas por operación; cálculo automático; varias alternativas por trabajo y duplicado de un presupuesto como nueva alternativa |
| 5. Consulta e historial | Historial filtrable por estado (pendiente / aceptado / rechazado) y búsqueda; cambio de estado; vista imprimible / PDF para el cliente |
| 6. Integración y validación | Validación con Zod en cliente y servidor; pruebas unitarias de cálculos |
| 7. Puesta en funcionamiento | Imagen Docker y Docker Compose de producción |

### Cálculo del presupuesto

```
Subtotal material   = cantidad × precio unitario
Costo de operación  = tiempo estimado (h) × tarifa por hora aplicada
Total               = Σ subtotales de materiales + Σ costos de operaciones
```

Las máquinas se registran como recurso utilizado en cada operación (con su tiempo de uso) y no suman costo,
tal como define el diagrama entidad-relación. El precio unitario y la tarifa se **copian** al presupuesto
al elegir el material/operación (y pueden modificarse), de modo que un cambio posterior en el catálogo no
altera presupuestos ya emitidos. El total siempre se recalcula en el servidor.

### Pruebas funcionales (Playwright)

Recorren la aplicación en un navegador real (Microsoft Edge instalado en la máquina): acceso y validación del
login, ABM de clientes y materiales, y el flujo completo trabajo → presupuesto → cambio de estado → alternativa
duplicada → historial con filtros → vista imprimible. También generan capturas de pantalla de las vistas
principales en modo claro y oscuro (`test-results/capturas`).

```bash
npm run db:up && npm run db:seed   # base de datos con el administrador
npm run test:e2e                   # inicia `npm run dev` si no está corriendo
npx playwright show-report         # informe HTML con el resultado
```

> Para usar Chrome en lugar de Edge, cambiar `channel: "msedge"` por `"chrome"` en `playwright.config.ts`.
> Cada ejecución crea clientes y trabajos de prueba con el prefijo "Cliente E2E".

---

## Estructura del proyecto

```
prisma/
  schema.prisma          Modelo de datos (según el diagrama ER + tabla usuario)
  migrations/            Migraciones SQL
  seed.ts                Administrador y datos de ejemplo
src/
  auth.ts                Configuración de Auth.js
  proxy.ts               Protección de rutas (redirige a /login sin sesión)
  actions/               Server Actions: altas, modificaciones y bajas
  lib/
    datos/               Consultas a la base de datos (lectura)
    dal.ts               Verificación de sesión en cada consulta/acción
    calculos.ts          Cálculo de subtotales y totales (+ pruebas)
    validaciones.ts      Esquemas Zod compartidos por formularios y servidor
    formato.ts           Formato de moneda, números y fechas (es-AR)
  components/
    ui/                  Componentes de shadcn/ui
    *.tsx                Componentes propios (composiciones de shadcn)
  app/
    (acceso)/login       Inicio de sesión
    (panel)/             Pantallas con barra lateral
    (impresion)/imprimir Vista imprimible del presupuesto
e2e/                     Pruebas funcionales con Playwright
docker-compose.yml       PostgreSQL para desarrollo
docker-compose.prod.yml  Base de datos + aplicación para la entrega
Dockerfile               Imagen de producción
```

### Convenciones de interfaz

- Se usan los componentes de **shadcn/ui** con sus variantes nativas (`variant`, `size`); no se reestilizan con clases.
- Tailwind se usa solo para **disposición** (flex, grid, espaciados, anchos).
- Los colores provienen únicamente de los tokens del tema (`src/app/globals.css`), con modo claro/oscuro.
