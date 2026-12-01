"use server";

// Altas, modificaciones y bajas de clientes, materiales, operaciones y máquinas.
// Cada acción: verifica la sesión → valida con Zod → escribe en la base → revalida la vista.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/dal";
import { errorDeBase, errorDeValidacion, exito, type Resultado } from "@/lib/resultado";
import {
  clienteSchema,
  maquinaSchema,
  materialSchema,
  operacionSchema,
  type ClienteDatos,
  type MaquinaDatos,
  type MaterialDatos,
  type OperacionDatos,
} from "@/lib/validaciones";

const vacioANull = (valor: string) => (valor === "" ? null : valor);

// ---------- Clientes ----------

export async function guardarCliente(id: number | null, datos: ClienteDatos): Promise<Resultado> {
  await requerirAdmin();
  const v = clienteSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  const data = { nombre: v.data.nombre, telefono: vacioANull(v.data.telefono), email: vacioANull(v.data.email) };
  try {
    if (id) await prisma.cliente.update({ where: { id }, data });
    else await prisma.cliente.create({ data });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito(id ? "Cliente actualizado" : "Cliente creado");
}

export async function eliminarCliente(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.cliente.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error, "El cliente tiene trabajos registrados y no se puede eliminar");
  }
  revalidatePath("/", "layout");
  return exito("Cliente eliminado");
}

// ---------- Materiales ----------

export async function guardarMaterial(id: number | null, datos: MaterialDatos): Promise<Resultado> {
  await requerirAdmin();
  const v = materialSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  try {
    if (id) await prisma.material.update({ where: { id }, data: v.data });
    else await prisma.material.create({ data: v.data });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito(id ? "Material actualizado" : "Material creado");
}

export async function eliminarMaterial(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.material.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error, "El material se usa en presupuestos y no se puede eliminar");
  }
  revalidatePath("/", "layout");
  return exito("Material eliminado");
}

// ---------- Operaciones ----------

export async function guardarOperacion(id: number | null, datos: OperacionDatos): Promise<Resultado> {
  await requerirAdmin();
  const v = operacionSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  try {
    if (id) await prisma.operacion.update({ where: { id }, data: v.data });
    else await prisma.operacion.create({ data: v.data });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito(id ? "Operación actualizada" : "Operación creada");
}

export async function eliminarOperacion(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.operacion.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error, "La operación se usa en presupuestos y no se puede eliminar");
  }
  revalidatePath("/", "layout");
  return exito("Operación eliminada");
}

// ---------- Máquinas ----------

export async function guardarMaquina(id: number | null, datos: MaquinaDatos): Promise<Resultado> {
  await requerirAdmin();
  const v = maquinaSchema.safeParse(datos);
  if (!v.success) return errorDeValidacion(v.error);

  const data = { nombre: v.data.nombre, descripcion: vacioANull(v.data.descripcion) };
  try {
    if (id) await prisma.maquina.update({ where: { id }, data });
    else await prisma.maquina.create({ data });
  } catch (error) {
    return errorDeBase(error);
  }
  revalidatePath("/", "layout");
  return exito(id ? "Máquina actualizada" : "Máquina creada");
}

export async function eliminarMaquina(id: number): Promise<Resultado> {
  await requerirAdmin();
  try {
    await prisma.maquina.delete({ where: { id } });
  } catch (error) {
    return errorDeBase(error, "La máquina se usa en presupuestos y no se puede eliminar");
  }
  revalidatePath("/", "layout");
  return exito("Máquina eliminada");
}
