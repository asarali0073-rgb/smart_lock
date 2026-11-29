import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'media.adeo.com' },
      { protocol: 'https', hostname: 'cdn.shopify.com' },
      { protocol: 'https', hostname: 'images-na.ssl-images-amazon.com' },
      { protocol: 'https', hostname: 'image.made-in-china.com' },
    ],
  },
  // Admin photo uploads go through a server action.
  experimental: {
    serverActions: { bodySizeLimit: '6mb' },
    // Limit build workers so static page generation stays within the memory budget.
    cpus: 1,
  },
};

export default nextConfig;
