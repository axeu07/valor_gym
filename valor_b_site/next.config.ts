import type { NextConfig } from "next";

/** Served from the mockups folder as /b-four-plates. Set BASE_PATH="" to build for a domain root. */
const basePath = process.env.BASE_PATH ?? "/b-four-plates";

const nextConfig: NextConfig = {
  // Static export: the `out/` folder can be hosted anywhere (Netlify, Vercel, cPanel).
  output: "export",
  basePath,
  // plain <img>/<source> paths are not prefixed by Next, so lib/media.ts adds this itself
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false,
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
