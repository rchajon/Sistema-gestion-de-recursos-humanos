import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

/** Rutas accesibles sin autenticación */
const PUBLIC_PATHS = ["/login", "/registro"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Ignorar assets internos de Next.js y API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const token = req.cookies.get("pdc_session")?.value ?? null;
  const session = token ? await verifyToken(token) : null;

  // Usuario autenticado intentando acceder al login → redirigir al panel
  if (isPublic && session && pathname === "/login") {
    return NextResponse.redirect(new URL("/paises", req.url));
  }

  // Ruta protegida sin sesión válida → redirigir al login
  if (!isPublic && !session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
