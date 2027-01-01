import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Contact is a part of the home page now, so old links still work
  redirects: async () => [
    { source: '/contact', destination: '/#contact', permanent: false },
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
