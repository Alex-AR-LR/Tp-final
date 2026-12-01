// Seed: crea (o actualiza) el usuario administrador y carga datos de ejemplo
// en los catálogos si están vacíos. Se ejecuta con: npm run db:seed
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@taller.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "admin1234";
  const nombre = process.env.ADMIN_NOMBRE ?? "Administrador";
  const passwordHash = await bcrypt.hash(password, 12);

  // Un solo administrador: si cambia el email en .env, se reemplaza el anterior.
  await prisma.usuario.deleteMany({ where: { email: { not: email } } });
  await prisma.usuario.upsert({
    where: { email },
    update: { nombre, passwordHash },
    create: { email, nombre, passwordHash },
  });
  console.log(`✔ Administrador listo: ${email}`);

  if ((await prisma.material.count()) === 0) {
    await prisma.material.createMany({
      data: [
        { nombre: "Barra acero SAE 1045 Ø 1\"", unidadMedida: "m", precioReferencia: 18500 },
        { nombre: "Barra acero SAE 1010 Ø 3/4\"", unidadMedida: "m", precioReferencia: 9800 },
        { nombre: "Barra bronce SAE 64 Ø 2\"", unidadMedida: "kg", precioReferencia: 32000 },
        { nombre: "Barra aluminio 6061 Ø 1 1/2\"", unidadMedida: "m", precioReferencia: 21000 },
        { nombre: "Grilón (nylon) Ø 2\"", unidadMedida: "m", precioReferencia: 15500 },
      ],
    });
    console.log("✔ Materiales de ejemplo");
  }

  if ((await prisma.operacion.count()) === 0) {
    await prisma.operacion.createMany({
      data: [
        { nombre: "Cilindrado", tarifaHora: 12000 },
        { nombre: "Refrentado", tarifaHora: 11000 },
        { nombre: "Roscado", tarifaHora: 15000 },
        { nombre: "Taladrado", tarifaHora: 10000 },
        { nombre: "Fresado", tarifaHora: 16000 },
        { nombre: "Ranurado", tarifaHora: 13000 },
      ],
    });
    console.log("✔ Operaciones de ejemplo");
  }

  if ((await prisma.maquina.count()) === 0) {
    await prisma.maquina.createMany({
      data: [
        { nombre: "Torno paralelo", descripcion: "Torno convencional, distancia entre puntos 1000 mm" },
        { nombre: "Fresadora universal", descripcion: "Fresadora con cabezal universal" },
        { nombre: "Agujereadora de banco", descripcion: "Taladro de columna" },
        { nombre: "Amoladora de banco", descripcion: "Para afilado de herramientas" },
      ],
    });
    console.log("✔ Máquinas de ejemplo");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
