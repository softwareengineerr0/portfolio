import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

// Lets us write articles in .mdx files
const withMDX = createMDX({
  options: { rehypePlugins: ['rehype-slug', 'rehype-highlight'] },
});

export default withMDX(nextConfig);
