'use client';

import NextImage from 'next/image';
import NextLink from 'next/link';
import { useRef, type ReactNode } from 'react';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { projects, type Project } from '@/content/projects';
import { useInViewport } from '@/hooks/use-in-viewport';
import { cssProps, numToMs } from '@/lib/style';
import styles from './project-details.module.css';

/** Everything below the video of a project. The words come from src/content/projects.ts */
export function ProjectDetails({ project }: { project: Project }) {
  const { overview, steps, featuresTitle, features, myPart, stack, note } = project;

  return (
    <>
      <Block title="In short">
        <Heading className={styles.overview} level={4} as="p" weight="regular">
          {overview}
        </Heading>
      </Block>

      {steps && (
        <Block title="How it works">
          <ol className={styles.steps}>
            {steps.map(({ title, text }, index) => (
              <li className={styles.step} style={getDelay(index)} key={title}>
                <span aria-hidden className={styles.stepNumber}>
                  {index + 1}
                </span>
                <Heading level={5} as="h3">
                  {title}
                </Heading>
                <Text as="p" size="s">
                  {text}
                </Text>
              </li>
            ))}
          </ol>
        </Block>
      )}

      <Block title={featuresTitle}>
        <ul className={styles.features}>
          {features.map(({ title, text }, index) => (
            <li className={styles.feature} style={getDelay(index)} key={title}>
              <Heading level={5} as="h3">
                {title}
              </Heading>
              <Text as="p" size="s">
                {text}
              </Text>
            </li>
          ))}
        </ul>
      </Block>

      {myPart && (
        <Block title="My part">
          <ul className={styles.part}>
            {myPart.map(text => (
              <li className={styles.partItem} key={text}>
                <Icon className={styles.partIcon} icon="check" />
                <Text as="span">{text}</Text>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {stack && (
        <Block title="Tools">
          <dl className={styles.stack}>
            {stack.map(({ label, value }) => (
              <div className={styles.stackRow} key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      {note && (
        <Block title="Good to know">
          <Text as="p">{note}</Text>
        </Block>
      )}

      <NextProject slug={project.slug} />
    </>
  );
}

const getDelay = (index: number) => cssProps({ delay: numToMs(index * 90) });

/** The title on the left and the content on the right. It fades in when you reach it. */
function Block({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInViewport(ref, { once: true, threshold: 0.15 });

  return (
    <Section className={styles.section} as="section">
      <div className={styles.block} data-visible={visible} ref={ref}>
        <Heading className={styles.blockTitle} level={4} as="h2">
          {title}
        </Heading>
        <div>{children}</div>
      </div>
    </Section>
  );
}

/** A large link to the next project at the end of the page */
function NextProject({ slug }: { slug: string }) {
  const index = projects.findIndex(project => project.slug === slug);
  const next = projects[(index + 1) % projects.length];

  return (
    <Section className={styles.section} as="nav" aria-label="More projects">
      <NextLink className={styles.next} href={`/projects/${next.slug}`}>
        <span className={styles.nextText}>
          <Text secondary size="s">
            Next project
          </Text>
          <Heading level={3} as="span">
            {next.title}
          </Heading>
        </span>
        <NextImage
          className={styles.nextImage}
          data-device={next.device.type}
          src={next.device.screens[0].image}
          alt=""
          sizes="280px"
        />
        <Icon className={styles.nextIcon} icon="arrow-right" />
      </NextLink>
    </Section>
  );
}
