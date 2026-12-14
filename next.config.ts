import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: process.env.PAGES_BASE_PATH,
  env: {
    NEXT_PUBLIC_BLOG_BASE: process.env.BLOG_HOST ? "" : "/blog",
  },
  experimental: {
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
  },
};

export default nextConfig;
