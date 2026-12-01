import { Prisma } from "@/generated/prisma/client";
import type { z } from "zod";

/** Respuesta estándar de todas las Server Actions. */
export type Resultado<T = undefined> =
  | { ok: true; mensaje: string; datos?: T }
  | { ok: false; error: string };

export function exito<T>(mensaje: string, datos?: T): Resultado<T> {
  return { ok: true, mensaje, datos };
}

export function fallo(error: string): Resultado<never> {
  return { ok: false, error };
}

/** Primer mensaje de error de una validación Zod. */
export function errorDeValidacion(error: z.ZodError): Resultado<never> {
  return fallo(error.issues[0]?.message ?? "Datos inválidos");
}

/** Traduce errores conocidos de Prisma a mensajes para el usuario. */
export function errorDeBase(error: unknown, enUso = "El registro está en uso y no se puede eliminar"): Resultado<never> {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2003") return fallo(enUso);
    if (error.code === "P2025") return fallo("El registro ya no existe");
  }
  console.error(error);
  return fallo("Ocurrió un error inesperado. Intentá nuevamente.");
}
