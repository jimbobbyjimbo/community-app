import type { NextConfig } from 'next';

const endpoint = process.env.NEON_ENDPOINT_URL_S3;
if (!endpoint) throw new Error('Missing endpoint!! NEON_ENDPOINT_URL_S3');

const { hostname } = new URL(endpoint);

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
    remotePatterns: [
      {
        protocol: 'https',
        hostname,
        port: '',
        pathname: `/assets/avatars/**`,
        search: '',
      },
      {
        protocol: 'https',
        hostname,
        port: '',
        pathname: `/assets/links/**`,
        search: '',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/webhooks/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: 'legacy-cobalt-magnetize.ngrok-free.dev',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
