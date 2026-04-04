import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Apunta al directorio raíz del proyecto para evitar el warning de workspace
    root: __dirname,
  },
};

export default nextConfig;
