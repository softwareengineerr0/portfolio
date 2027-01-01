import type { MDXComponents } from 'mdx/types';
import { articleMarkdown } from '@/components/sections/article-markdown';

/** Next.js uses this file to decide how articles look */
export function useMDXComponents(): MDXComponents {
  return articleMarkdown;
}
