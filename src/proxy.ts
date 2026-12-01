// Proxy (antes "middleware" en Next.js < 16): verificación rápida de sesión
// antes de cada request. Si no hay sesión redirige a /login.
// Es una primera barrera; cada consulta y acción vuelve a verificar la sesión (ver lib/dal.ts).
export { auth as proxy } from "@/auth";

export const config = {
  // Todo excepto la API de Auth.js, archivos estáticos e imágenes.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
