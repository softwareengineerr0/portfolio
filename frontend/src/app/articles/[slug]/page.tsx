import type { Metadata } from 'next';
import { ArticlePage } from '@/components/sections/article-page';
import { getArticle, getArticleSlugs } from '@/lib/articles';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getArticleSlugs()).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { summary } = await getArticle((await params).slug);
  return { title: summary.title, description: summary.summary };
}

export default async function Page({ params }: Props) {
  const { Content, summary } = await getArticle((await params).slug);

  return (
    <ArticlePage article={summary}>
      <Content />
    </ArticlePage>
  );
}
