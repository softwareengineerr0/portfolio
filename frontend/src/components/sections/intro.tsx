'use client';

import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import { useEffect, useState, type MouseEvent } from 'react';
import { useTheme } from '@/components/layout/theme-provider';
import { DecoderText } from '@/components/ui/decoder-text';
import { Heading } from '@/components/ui/heading';
import { Section } from '@/components/ui/section';
import { Transition } from '@/components/ui/transition';
import { VisuallyHidden } from '@/components/ui/visually-hidden';
import { site } from '@/content/site';
import { useScrollToHash } from '@/hooks/use-scroll-to-hash';
import { cssProps } from '@/lib/style';
import { tokens } from '@/lib/theme';
import styles from './intro.module.css';

const DisplacementSphere = dynamic(
  () =>
    import('@/components/three/displacement-sphere').then(
      module => module.DisplacementSphere,
    ),
  { ssr: false },
);

type IntroProps = { id: string; scrollIndicatorHidden: boolean };

/** The first screen: your name, what you do and the 3D ball */
export function Intro({ id, scrollIndicatorHidden }: IntroProps) {
  const { theme } = useTheme();
  const scrollToHash = useScrollToHash();
  const titleId = `${id}-title`;

  const handleScrollClick = (event: MouseEvent) => {
    event.preventDefault();
    scrollToHash('#project-1');
  };

  return (
    <Section
      className={styles.intro}
      as="section"
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <DisplacementSphere />
      {/* The key plays the text animation again when the theme changes */}
      <Transition in key={theme} timeout={3000}>
        {({ visible, status }) => (
          <>
            <header className={styles.text}>
              <h1 className={styles.name} data-visible={visible} id={titleId}>
                <DecoderText text={site.name} delay={500} />
              </h1>
              <Heading level={0} as="h2" className={styles.title}>
                <VisuallyHidden className={styles.label}>
                  {[site.title, ...site.disciplines.slice(1)].join(', ')}
                </VisuallyHidden>
                <span aria-hidden className={styles.row}>
                  <span
                    className={styles.word}
                    data-status={status}
                    style={cssProps({ delay: tokens.base.durationXS })}
                  >
                    {site.role}
                  </span>
                  <span className={styles.line} data-status={status} />
                </span>
                <Disciplines />
              </Heading>
            </header>
            <NextLink
              href="/#project-1"
              className={styles.scrollIndicator}
              data-status={status}
              data-hidden={scrollIndicatorHidden}
              onClick={handleScrollClick}
            >
              <VisuallyHidden>Scroll to projects</VisuallyHidden>
            </NextLink>
            <NextLink
              href="/#project-1"
              className={styles.mobileScrollIndicator}
              data-status={status}
              data-hidden={scrollIndicatorHidden}
              onClick={handleScrollClick}
            >
              <VisuallyHidden>Scroll to projects</VisuallyHidden>
              <svg
                aria-hidden
                stroke="currentColor"
                width="43"
                height="15"
                viewBox="0 0 43 15"
              >
                <path d="M1 1l20.5 12L42 1" strokeWidth="2" fill="none" />
              </svg>
            </NextLink>
          </>
        )}
      </Transition>
    </Section>
  );
}

/** Shows one word at a time and changes it every 5 seconds */
function Disciplines() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex(current => (current + 1) % site.disciplines.length),
      5000,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <span aria-hidden className={styles.row}>
      {site.disciplines.map((item, itemIndex) => (
        <Transition
          key={item}
          unmount
          in={itemIndex === index}
          timeout={{ enter: 3000, exit: 2000 }}
        >
          {({ status }) => (
            <span
              className={styles.word}
              data-plus
              data-status={status}
              style={cssProps({ delay: tokens.base.durationL })}
            >
              {item}
            </span>
          )}
        </Transition>
      ))}
    </span>
  );
}
