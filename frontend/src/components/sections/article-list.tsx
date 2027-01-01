'use client';

import NextLink from 'next/link';
import banner from '@/assets/images/articles/banner.jpg';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { DecoderText } from '@/components/ui/decoder-text';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Image } from '@/components/ui/image';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { useWindowSize } from '@/hooks/use-window-size';
import type { ArticleSummary } from '@/lib/articles';
import { classes, cssProps } from '@/lib/style';
import { formatDate } from '@/lib/utils';
import styles from './article-list.module.css';

const singleColumnWidth = 1190;

/** The articles page: one big article and a list with the others */
export function ArticleList({ articles }: { articles: ArticleSummary[] }) {
  const { width } = useWindowSize();
  const featured = articles.find(article => article.featured) ?? articles[0];
  const others = articles.filter(article => article !== featured);
  const isSingleColumn = width <= singleColumnWidth;

  const header = (
    <header className={styles.header}>
      <Heading className={styles.heading} level={5} as="h1">
        <DecoderText text="Latest articles" />
      </Heading>
    </header>
  );

  const list = (
    <div className={styles.list}>
      {!isSingleColumn && header}
      {others.map((article, index) => (
        <ArticleCard key={article.slug} article={article} index={index} />
      ))}
      {others.length < 2 && <ComingSoonCard index={others.length} />}
    </div>
  );

  const featuredCard = featured && <ArticleCard article={featured} isFeatured />;

  return (
    <article className={styles.articles}>
      <Section className={styles.content}>
        <div className={styles.grid}>
          {isSingleColumn ? (
            <>
              {header}
              {featuredCard}
              {list}
            </>
          ) : (
            <>
              {list}
              {featuredCard}
            </>
          )}
        </div>
      </Section>
      <Footer />
    </article>
  );
}

type ArticleCardProps = { article: ArticleSummary; index?: number; isFeatured?: boolean };

function ArticleCard({ article, index = 0, isFeatured = false }: ArticleCardProps) {
  return (
    <article
      className={styles.post}
      data-featured={isFeatured}
      style={cssProps({ delay: index * 100 + 200 })}
    >
      {isFeatured && (
        <>
          <Text className={styles.postLabel} size="s">
            Featured
          </Text>
          <div className={styles.postImage}>
            <Image src={banner} alt="" sizes="(max-width: 1190px) 100vw, 60vw" />
          </div>
        </>
      )}
      <NextLink href={`/articles/${article.slug}`} className={styles.postLink}>
        <div className={styles.postDetails}>
          <div aria-hidden className={styles.postDate}>
            <Divider notchWidth="64px" notchHeight="8px" />
            {formatDate(article.date)}
          </div>
          <Heading as="h2" level={isFeatured ? 2 : 4}>
            {article.title}
          </Heading>
          <Text size={isFeatured ? 'l' : 's'} as="p">
            {article.summary}
          </Text>
          <div className={styles.postFooter}>
            <Button secondary iconHoverShift icon="chevron-right" as="div">
              Read article
            </Button>
            <Text className={styles.timecode} size="s">
              {article.minutes} min read
            </Text>
          </div>
        </div>
      </NextLink>
    </article>
  );
}

function ComingSoonCard({ index }: { index: number }) {
  return (
    <div
      aria-hidden
      className={classes(styles.post, styles.skeleton)}
      data-featured={false}
      style={cssProps({ delay: index * 100 + 200 })}
    >
      <div className={styles.postLink}>
        <div className={styles.postDetails}>
          <div className={styles.postDate}>
            <Divider notchWidth="64px" notchHeight="8px" />
            Coming soon...
          </div>
          <div className={styles.skeletonBone} style={{ height: 24, width: '70%' }} />
          <div className={styles.skeletonBone} style={{ height: 90, width: '100%' }} />
        </div>
      </div>
    </div>
  );
}
