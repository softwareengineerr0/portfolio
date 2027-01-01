'use client';

import NextImage from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CountUp } from '@/components/ui/count-up';
import { DecoderText } from '@/components/ui/decoder-text';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import { VisuallyHidden } from '@/components/ui/visually-hidden';
import { cv, education, educationIntro, type Education } from '@/content/education';
import { cssProps, numToMs } from '@/lib/style';
import styles from './education.module.css';

type EducationSectionProps = { id: string; visible: boolean };

/** The Education part of the home page. The words come from src/content/education.ts */
export function EducationSection({ id, visible: sectionVisible }: EducationSectionProps) {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.education}
      onFocus={() => setFocused(true)}
      as="section"
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition in={sectionVisible || focused}>
        {({ visible }) => (
          <div className={styles.content} data-visible={visible}>
            <header className={styles.header}>
              <div className={styles.tag} aria-hidden>
                <Divider
                  notchWidth="64px"
                  notchHeight="8px"
                  collapsed={!visible}
                  collapseDelay={600}
                />
              </div>
              <Heading className={styles.title} level={3} as="h2" id={titleId}>
                <DecoderText text="Education" start={visible} delay={400} />
              </Heading>
              <Text className={styles.intro} as="p">
                {educationIntro}
              </Text>
              <div className={styles.cv}>
                <Button iconEnd="download" href={cv.href} download={cv.fileName}>
                  Download CV
                </Button>
              </div>
            </header>
            <ol className={styles.list}>
              {education.map((item, index) => (
                <Entry key={item.title} item={item} index={index} />
              ))}
            </ol>
          </div>
        )}
      </Transition>
    </Section>
  );
}

function Entry({ item, index }: { item: Education; index: number }) {
  const { period, title, school, result, years } = item;

  return (
    <li
      className={styles.entry}
      data-current={Boolean(years)}
      style={cssProps({ delay: numToMs(300 + index * 160) })}
    >
      <Text className={styles.period} size="s" as="p">
        {period}
      </Text>
      <div className={styles.row}>
        <div>
          <Heading level={4} as="h3">
            {title}
          </Heading>
          <School {...school} />
        </div>
        {result && (
          <p className={styles.result}>
            <CountUp
              className={styles.resultValue}
              value={result.value}
              delay={300 + index * 160}
            />
            <span className={styles.resultLabel}>{result.label}</span>
          </p>
        )}
      </div>
      {years && <Years {...years} />}
    </li>
  );
}

/** The logo and the name. With an address, both open the website of the school. */
function School({ name, logo, href }: Education['school']) {
  const content = (
    <>
      <NextImage className={styles.logo} src={logo} alt="" width={36} height={36} />
      <span className={styles.schoolName}>{name}</span>
    </>
  );

  if (!href) return <p className={styles.school}>{content}</p>;

  return (
    <a
      className={styles.school}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} (opens a new tab)`}
    >
      {content}
      <Icon className={styles.schoolIcon} icon="chevron-right" size={18} />
    </a>
  );
}

/** One line for every year: full when it is finished, moving when it is this year */
function Years({ done, total }: { done: number; total: number }) {
  return (
    <div className={styles.years}>
      <VisuallyHidden>{`${done} of ${total} years finished`}</VisuallyHidden>
      {Array.from({ length: total }, (_, index) => (
        <span
          aria-hidden
          className={styles.year}
          data-state={index < done ? 'done' : index === done ? 'now' : 'next'}
          style={cssProps({ delay: numToMs(900 + index * 180) })}
          key={index}
        >
          {index === done ? 'Now' : `Year ${index + 1}`}
        </span>
      ))}
    </div>
  );
}
