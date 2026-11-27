import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker imajı için minimal, bağımsız çıktı
  output: "standalone",
  async headers() {
    return [
      {
        source: "/mak-admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" }],
      },
    ];
  },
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
