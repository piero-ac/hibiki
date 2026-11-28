import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
    // Vercel restores .next/cache between builds, and a restored Turbopack
    // build cache once shipped a stale globals.css (the old theme) to
    // production. Build from clean source every time.
    turbopackFileSystemCacheForBuild: false,
  },
  // The signed-in app used to live under /protected. Keep old bookmarks and
  // already-sent confirmation emails working.
  async redirects() {
    return [
      { source: "/protected", destination: "/home", permanent: true },
      {
        source: "/protected/sentences/:path*",
        destination: "/lessons/:path*",
        permanent: true,
      },
      { source: "/protected/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
