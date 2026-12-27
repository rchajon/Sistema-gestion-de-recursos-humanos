import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const ruta = (r: string) => fileURLToPath(new URL(r, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // "server-only" falla a propósito fuera de Next; en las pruebas no hace falta.
      "server-only": ruta("./tests/apoyo/vacio.ts"),
      "@": ruta("."),
    },
  },
  test: { include: ["tests/**/*.test.ts"], env: { AUTH_SECRET: "solo-para-las-pruebas-de-este-proyecto" } },
});
