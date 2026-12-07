import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // libSQL bringt native Bindings mit und darf nicht gebündelt werden.
  serverExternalPackages: ["@libsql/client", "libsql"],
  poweredByHeader: false,
  // Eigenständiges Projekt im Unterordner des Video-Repos.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
