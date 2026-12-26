import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fully static site, served from Cloudflare. Data comes from Supabase.
  output: 'export',
  images: { unoptimized: true },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
