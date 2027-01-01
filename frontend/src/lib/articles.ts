import fs from 'node:fs/promises';
import path from 'node:path';
import type { ComponentType } from 'react';
import { readingTime } from './utils';

/** The details at the top of every .mdx file */
export type ArticleInfo = {
  title: string;
  summary: string;
  date: string;
  /** Show it big on the articles page */
  featured?: boolean;
};

export type ArticleSummary = ArticleInfo & { slug: string; minutes: number };

const folder = path.join(process.cwd(), 'src/content/articles');

/** Every .mdx file in src/content/articles is an article */
export async function getArticleSlugs() {
  const files = await fs.readdir(folder);
  return files
    .filter(file => file.endsWith('.mdx'))
    .map(file => file.replace('.mdx', ''));
}

export async function getArticle(slug: string) {
  const { default: Content, article } = (await import(
    `@/content/articles/${slug}.mdx`
  )) as { default: ComponentType; article: ArticleInfo };
  const text = await fs.readFile(path.join(folder, `${slug}.mdx`), 'utf8');
  const summary: ArticleSummary = { ...article, slug, minutes: readingTime(text) };

  return { Content, summary };
}

/** All articles, newest first */
export async function getArticles() {
  const slugs = await getArticleSlugs();
  const articles = await Promise.all(
    slugs.map(async slug => (await getArticle(slug)).summary),
  );
  return articles.sort((a, b) => b.date.localeCompare(a.date));
}
