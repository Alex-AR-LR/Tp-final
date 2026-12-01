import "server-only";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";
import type { Prisma } from "@/generated/prisma/client";
import type { Estado } from "@/lib/validaciones";

export type FiltrosHistorial = { estado?: Estado; busqueda?: string };

export async function listarPresupuestos({ estado, busqueda }: FiltrosHistorial = {}) {
  await requerirAdmin();
  const where: Prisma.PresupuestoWhereInput = {};
  if (estado) where.estado = estado;
  if (busqueda) {
    where.trabajo = {
      OR: [
        { descripcion: { contains: busqueda, mode: "insensitive" } },
        { cliente: { nombre: { contains: busqueda, mode: "insensitive" } } },
      ],
    };
  }
  const presupuestos = await prisma.presupuesto.findMany({
    where,
    orderBy: { fecha: "desc" },
    include: { trabajo: { include: { cliente: { select: { id: true, nombre: true } } } } },
  });
  return presupuestos.map((p) => ({ ...p, total: p.total.toNumber() }));
}
export type PresupuestoFila = Awaited<ReturnType<typeof listarPresupuestos>>[number];

export async function resumenPresupuestos() {
  await requerirAdmin();
  const [porEstado, clientes, trabajos] = await Promise.all([
    prisma.presupuesto.groupBy({ by: ["estado"], _count: true, _sum: { total: true } }),
    prisma.cliente.count(),
    prisma.trabajo.count(),
  ]);
  const de = (estado: Estado) => porEstado.find((g) => g.estado === estado);
  return {
    clientes,
    trabajos,
    pendientes: de("PENDIENTE")?._count ?? 0,
    aceptados: de("ACEPTADO")?._count ?? 0,
    rechazados: de("RECHAZADO")?._count ?? 0,
    montoAceptado: de("ACEPTADO")?._sum.total?.toNumber() ?? 0,
  };
}

export async function obtenerPresupuesto(id: number) {
  await requerirAdmin();
  const p = await prisma.presupuesto.findUnique({
    where: { id },
    include: {
      trabajo: { include: { cliente: true } },
      detallesMaterial: { orderBy: { id: "asc" }, include: { material: true } },
      detallesOperacion: {
        orderBy: { id: "asc" },
        include: {
          operacion: true,
          maquinas: { orderBy: { id: "asc" }, include: { maquina: true } },
        },
      },
    },
  });
  if (!p) return null;

  // Número de alternativa: posición del presupuesto entre los del mismo trabajo.
  const anteriores = await prisma.presupuesto.count({
    where: { trabajoId: p.trabajoId, id: { lt: p.id } },
  });

  return {
    id: p.id,
    fecha: p.fecha,
    estado: p.estado,
    observaciones: p.observaciones ?? "",
    total: p.total.toNumber(),
    alternativa: anteriores + 1,
    trabajo: p.trabajo,
    materiales: p.detallesMaterial.map((d) => ({
      id: d.id,
      materialId: d.materialId,
      nombre: d.material.nombre,
      unidadMedida: d.material.unidadMedida,
      cantidad: d.cantidad.toNumber(),
      precioUnitario: d.precioUnitario.toNumber(),
      subtotal: d.subtotal.toNumber(),
    })),
    operaciones: p.detallesOperacion.map((d) => ({
      id: d.id,
      operacionId: d.operacionId,
      nombre: d.operacion.nombre,
      tiempoEstimado: d.tiempoEstimado.toNumber(),
      tarifaHoraAplicada: d.tarifaHoraAplicada.toNumber(),
      costoOperacion: d.costoOperacion.toNumber(),
      maquinas: d.maquinas.map((m) => ({
        id: m.id,
        maquinaId: m.maquinaId,
        nombre: m.maquina.nombre,
        tiempoUso: m.tiempoUso.toNumber(),
      })),
    })),
  };
}
export type PresupuestoDetalle = NonNullable<Awaited<ReturnType<typeof obtenerPresupuesto>>>;
