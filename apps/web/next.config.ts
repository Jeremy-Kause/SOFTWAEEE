import type { NextConfig } from "next";

// .env ada di root monorepo, sedangkan Next.js hanya membaca folder aplikasinya sendiri.
try {
  process.loadEnvFile("../../.env");
} catch {
  // di Vercel variabelnya sudah ada di environment
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
