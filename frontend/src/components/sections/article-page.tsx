'use client';

import { type MouseEvent, type ReactNode } from 'react';
import banner from '@/assets/images/articles/banner.jpg';
import { Footer } from '@/components/layout/footer';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Image } from '@/components/ui/image';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import { useScrollToHash } from '@/hooks/use-scroll-to-hash';
import type { ArticleSummary } from '@/lib/articles';
import { cssProps, msToNum, numToMs } from '@/lib/style';
import { tokens } from '@/lib/theme';
import { formatDate } from '@/lib/utils';
import styles from './article.module.css';

type ArticlePageProps = { article: ArticleSummary; children: ReactNode };

export function ArticlePage({ article, children }: ArticlePageProps) {
  const scrollToHash = useScrollToHash();
  const words = article.title.split(' ');

  const handleArrowClick = (event: MouseEvent) => {
    event.preventDefault();
    scrollToHash('#article');
  };

  return (
    <article className={styles.post}>
      <Section>
        <div className={styles.banner}>
          <div className={styles.bannerImage}>
            <Image eager src={banner} alt="" sizes="100vw" />
          </div>
        </div>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Transition in timeout={msToNum(tokens.base.durationM)}>
              {({ visible }) => (
                <div className={styles.date}>
                  <Divider notchWidth="64px" notchHeight="8px" collapsed={!visible} />
                  <Text className={styles.dateText} data-visible={visible}>
                    {formatDate(article.date)}
                  </Text>
                </div>
              )}
            </Transition>
            <Heading level={2} as="h1" aria-label={article.title}>
              {words.map((word, index) => (
                <span className={styles.titleWordWrapper} key={`${word}-${index}`}>
                  <span
                    className={styles.titleWord}
                    style={cssProps({ delay: numToMs(index * 100 + 100) })}
                  >
                    {index < words.length - 1 ? `${word} ` : word}
                  </span>
                </span>
              ))}
            </Heading>
            <div className={styles.details}>
              <a
                href="#article"
                className={styles.arrow}
                aria-label="Scroll to the article"
                onClick={handleArrowClick}
              >
                <svg
                  aria-hidden
                  stroke="currentColor"
                  width="43"
                  height="15"
                  viewBox="0 0 43 15"
                >
                  <path d="M1 1l20.5 12L42 1" strokeWidth="2" fill="none" />
                </svg>
              </a>
              <div className={styles.timecode}>{article.minutes} min read</div>
            </div>
          </div>
        </header>
      </Section>
      <Section className={styles.wrapper} id="article" tabIndex={-1}>
        <Text as="div" size="l" className={styles.content}>
          {children}
        </Text>
      </Section>
      <Footer />
    </article>
  );
}
