"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";
import { errorDeBase, errorDeValidacion, exito, type Resultado } from "@/lib/resultado";
import { trabajoSchema, type TrabajoDatos } from "@/lib/validaciones";

export async function guardarTrabajo(
  id: number | null,
  datos: TrabajoDatos,
): Promise<Resultado<{ id: number }>> {
  await requerirAdmin();
  const v = trabajoSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  try {
    const trabajo = id
      ? await prisma.trabajo.update({ where: { id }, data: v.data })
      : await prisma.trabajo.create({ data: v.data });
    revalidatePath("/", "layout");
    return exito(id ? "Trabajo actualizado" : "Trabajo registrado", { id: trabajo.id });
  } catch (error) {
    return errorDeBase(error);
  }
}

/** Elimina el trabajo junto con todos sus presupuestos (borrado en cascada). */
export async function eliminarTrabajo(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.trabajo.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito("Trabajo eliminado");
}
