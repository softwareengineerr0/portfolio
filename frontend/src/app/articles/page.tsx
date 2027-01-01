import type { Metadata } from 'next';
import { ArticleList } from '@/components/sections/article-list';
import { getArticles } from '@/lib/articles';

export const metadata: Metadata = {
  title: 'Articles',
  description: 'Short articles about what I build and what I learn.',
};

export default async function ArticlesPage() {
  return <ArticleList articles={await getArticles()} />;
}
