"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";
import { costoOperacion, subtotalMaterial, totalPresupuesto } from "@/lib/calculos";
import { errorDeBase, errorDeValidacion, exito, fallo, type Resultado } from "@/lib/resultado";
import {
  estadoSchema,
  presupuestoSchema,
  type Estado,
  type PresupuestoDatos,
} from "@/lib/validaciones";

/** Arma las filas de detalle con importes calculados en el servidor. */
function armarDetalles(datos: PresupuestoDatos) {
  return {
    total: totalPresupuesto(datos.materiales, datos.operaciones),
    detallesMaterial: {
      create: datos.materiales.map((m) => ({
        materialId: m.materialId,
        cantidad: m.cantidad,
        precioUnitario: m.precioUnitario,
        subtotal: subtotalMaterial(m),
      })),
    },
    detallesOperacion: {
      create: datos.operaciones.map((o) => ({
        operacionId: o.operacionId,
        tiempoEstimado: o.tiempoEstimado,
        tarifaHoraAplicada: o.tarifaHoraAplicada,
        costoOperacion: costoOperacion(o),
        maquinas: {
          create: o.maquinas.map((mq) => ({ maquinaId: mq.maquinaId, tiempoUso: mq.tiempoUso })),
        },
      })),
    },
  };
}

export async function guardarPresupuesto(
  id: number | null,
  datos: PresupuestoDatos,
): Promise<Resultado<{ id: number }>> {
  await requerirAdmin();
  const v = presupuestoSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  const detalles = armarDetalles(v.data);
  const observaciones = v.data.observaciones || null;

  try {
    const presupuesto = id
      ? // Edición: se reemplazan los detalles en una transacción.
        await prisma.$transaction(async (tx) => {
          await tx.detalleMaterial.deleteMany({ where: { presupuestoId: id } });
          await tx.detalleOperacion.deleteMany({ where: { presupuestoId: id } });
          return tx.presupuesto.update({
            where: { id },
            data: { observaciones, ...detalles },
          });
        })
      : await prisma.presupuesto.create({
          data: { trabajoId: v.data.trabajoId, observaciones, ...detalles },
        });

    revalidatePath("/", "layout");
    return exito(id ? "Presupuesto actualizado" : "Presupuesto creado", { id: presupuesto.id });
  } catch (error) {
    return errorDeBase(error);
  }
}

export async function cambiarEstado(id: number, estado: Estado): Promise<Resultado> {
  await requerirAdmin();
  const v = estadoSchema.safeParse(estado);
  if (!v.success) return fallo("Estado inválido");

  try {
    await prisma.presupuesto.update({ where: { id }, data: { estado: v.data } });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito("Estado actualizado");
}

/** Crea una nueva alternativa copiando materiales, operaciones y máquinas de otro presupuesto. */
export async function duplicarPresupuesto(id: number): Promise<Resultado<{ id: number }>> {
  await requerirAdmin();
  const origen = await prisma.presupuesto.findUnique({
    where: { id },
    include: {
      detallesMaterial: true,
      detallesOperacion: { include: { maquinas: true } },
    },
  });
  if (!origen) return fallo("El presupuesto ya no existe");

  const datos: PresupuestoDatos = {
    trabajoId: origen.trabajoId,
    observaciones: origen.observaciones ?? "",
    materiales: origen.detallesMaterial.map((d) => ({
      materialId: d.materialId,
      cantidad: d.cantidad.toNumber(),
      precioUnitario: d.precioUnitario.toNumber(),
    })),
    operaciones: origen.detallesOperacion.map((d) => ({
      operacionId: d.operacionId,
      tiempoEstimado: d.tiempoEstimado.toNumber(),
      tarifaHoraAplicada: d.tarifaHoraAplicada.toNumber(),
      maquinas: d.maquinas.map((m) => ({ maquinaId: m.maquinaId, tiempoUso: m.tiempoUso.toNumber() })),
    })),
  };

  try {
    const copia = await prisma.presupuesto.create({
      data: { trabajoId: datos.trabajoId, observaciones: datos.observaciones || null, ...armarDetalles(datos) },
    });
    revalidatePath("/", "layout");
    return exito("Alternativa creada a partir del presupuesto", { id: copia.id });
  } catch (error) {
    return errorDeBase(error);
  }
}

export async function eliminarPresupuesto(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.presupuesto.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito("Presupuesto eliminado");
}
