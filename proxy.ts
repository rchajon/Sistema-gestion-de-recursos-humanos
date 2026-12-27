import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";
import { esPublica, INICIO } from "@/lib/rutas";

/**
 * Manda al inicio de sesión a quien abre el panel sin haber entrado.
 * Es una comodidad para quien navega, no la protección: los datos y las acciones
 * revisan la sesión por su cuenta (lib/session.ts).
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;

  if (session && pathname === "/login") {
    return NextResponse.redirect(new URL(INICIO, req.url));
  }

  if (!session && !esPublica(pathname)) {
    const loginUrl = new URL("/login", req.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Todo menos los archivos: estilos, imágenes, íconos y robots.txt
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:ico|png|svg|webp|txt)$).*)"],
};
