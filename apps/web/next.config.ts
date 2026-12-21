import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
  partialPrefetching: true,
  redirects: async () => [
    { source: '/', destination: '/bonds', permanent: false },
  ],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
