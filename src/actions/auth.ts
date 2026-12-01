"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema, type LoginDatos } from "@/lib/validaciones";
import { fallo, type Resultado } from "@/lib/resultado";

export async function iniciarSesion(datos: LoginDatos): Promise<Resultado> {
  const validacion = loginSchema.safeParse(datos);
  if (!validacion.success) return fallo("Revisá los datos ingresados");

  try {
    // Si las credenciales son correctas, signIn redirige al inicio (lanza NEXT_REDIRECT).
    await signIn("credentials", { ...validacion.data, redirectTo: "/" });
    return fallo("No se pudo iniciar sesión");
  } catch (error) {
    if (error instanceof AuthError) {
      return fallo("Email o contraseña incorrectos");
    }
    throw error; // la redirección debe propagarse
  }
}

export async function cerrarSesion() {
  await signOut({ redirectTo: "/login" });
}
