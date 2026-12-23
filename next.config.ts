import type { NextConfig } from 'next';

const base = process.env.NEXT_PUBLIC_ASSET_BASE_URL;
if (!base) throw new Error('Missing NEXT_PUBLIC_ASSET_BASE_URL');

const { hostname, pathname } = new URL(base);
const prefix = pathname.replace(/\/$/, '');

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    serverActions: { bodySizeLimit: '4mb' },
  },
  images: {
    remotePatterns: ['avatars', 'links', 'images', 'videos'].map((folder) => ({
      protocol: 'https' as const,
      hostname,
      pathname: `${prefix}/${folder}/**`,
    })),
  },
};

export default nextConfig;
