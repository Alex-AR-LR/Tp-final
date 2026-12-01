import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validaciones";

/**
 * Autenticación del único usuario administrador.
 * - Proveedor de credenciales (email + contraseña) contra la tabla `usuario`.
 * - Contraseña almacenada con hash bcrypt.
 * - Sesión en cookie JWT firmada con AUTH_SECRET.
 * - No existe registro público: el administrador se crea con el seed.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8 horas
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credenciales) {
        const datos = loginSchema.safeParse(credenciales);
        if (!datos.success) throw new CredentialsSignin();

        const usuario = await prisma.usuario.findUnique({
          where: { email: datos.data.email.toLowerCase() },
        });
        if (!usuario) throw new CredentialsSignin();

        const coincide = await bcrypt.compare(datos.data.password, usuario.passwordHash);
        if (!coincide) throw new CredentialsSignin();

        return { id: String(usuario.id), name: usuario.nombre, email: usuario.email };
      },
    }),
  ],
  callbacks: {
    // Usado por el proxy: solo deja pasar a usuarios autenticados.
    authorized({ auth, request }) {
      const enLogin = request.nextUrl.pathname.startsWith("/login");
      if (enLogin) {
        // Si ya inició sesión, no tiene sentido mostrar el login.
        return auth ? Response.redirect(new URL("/", request.nextUrl)) : true;
      }
      return !!auth;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
