import "server-only";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";

export async function listarTrabajos(clienteId?: number) {
  await requerirAdmin();
  const trabajos = await prisma.trabajo.findMany({
    where: clienteId ? { clienteId } : undefined,
    orderBy: { fechaRegistro: "desc" },
    include: {
      cliente: { select: { id: true, nombre: true } },
      presupuestos: { select: { estado: true } },
    },
  });
  return trabajos.map(({ presupuestos, ...t }) => ({
    ...t,
    cantidadPresupuestos: presupuestos.length,
    tieneAceptado: presupuestos.some((p) => p.estado === "ACEPTADO"),
  }));
}
export type TrabajoFila = Awaited<ReturnType<typeof listarTrabajos>>[number];

export async function obtenerTrabajo(id: number) {
  await requerirAdmin();
  const trabajo = await prisma.trabajo.findUnique({
    where: { id },
    include: {
      cliente: true,
      presupuestos: {
        orderBy: { id: "asc" },
        include: { _count: { select: { detallesMaterial: true, detallesOperacion: true } } },
      },
    },
  });
  if (!trabajo) return null;
  return {
    ...trabajo,
    presupuestos: trabajo.presupuestos.map(({ _count, ...p }) => ({
      ...p,
      total: p.total.toNumber(),
      cantidadMateriales: _count.detallesMaterial,
      cantidadOperaciones: _count.detallesOperacion,
    })),
  };
}
export type TrabajoDetalle = NonNullable<Awaited<ReturnType<typeof obtenerTrabajo>>>;
