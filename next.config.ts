import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async rewrites() {
    return [
      {
        source: "/img/:path*",
        destination:
          "https://raw.githubusercontent.com/trindadegu/estetica/main/img/:path*",
      },
    ];
  },
};

export default nextConfig;
