import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * Capa de acceso a datos (DAL): toda consulta o acción del servidor llama a
 * `requerirAdmin()` antes de tocar la base de datos. Así, aunque alguien
 * invoque una Server Action directamente por POST, no puede operar sin sesión.
 */
export async function requerirAdmin() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  return { id: sesion.user.id, nombre: sesion.user.name ?? "Administrador", email: sesion.user.email ?? "" };
}

export type Admin = Awaited<ReturnType<typeof requerirAdmin>>;
