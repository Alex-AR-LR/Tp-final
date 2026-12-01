import "server-only";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";

// Consultas de lectura de clientes, materiales, operaciones y máquinas.
// Los Decimal de Prisma se convierten a number para poder enviarlos a componentes cliente.

export async function listarClientes() {
  await requerirAdmin();
  const clientes = await prisma.cliente.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { trabajos: true } } },
  });
  return clientes.map(({ _count, ...c }) => ({ ...c, cantidadTrabajos: _count.trabajos }));
}
export type ClienteFila = Awaited<ReturnType<typeof listarClientes>>[number];

export async function listarMateriales() {
  await requerirAdmin();
  const materiales = await prisma.material.findMany({ orderBy: { nombre: "asc" } });
  return materiales.map((m) => ({ ...m, precioReferencia: m.precioReferencia.toNumber() }));
}
export type MaterialFila = Awaited<ReturnType<typeof listarMateriales>>[number];

export async function listarOperaciones() {
  await requerirAdmin();
  const operaciones = await prisma.operacion.findMany({ orderBy: { nombre: "asc" } });
  return operaciones.map((o) => ({ ...o, tarifaHora: o.tarifaHora.toNumber() }));
}
export type OperacionFila = Awaited<ReturnType<typeof listarOperaciones>>[number];

export async function listarMaquinas() {
  await requerirAdmin();
  return prisma.maquina.findMany({ orderBy: { nombre: "asc" } });
}
export type MaquinaFila = Awaited<ReturnType<typeof listarMaquinas>>[number];
