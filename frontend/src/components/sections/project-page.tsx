'use client';

import { useRef } from 'react';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Image } from '@/components/ui/image';
import { ScreenRecording } from '@/components/ui/screen-recording';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import type { Project } from '@/content/projects';
import { useParallax } from '@/hooks/use-parallax';
import { cssProps, msToNum, numToMs } from '@/lib/style';
import { tokens } from '@/lib/theme';
import backgroundImage from '@/assets/images/projects/background.jpg';
import styles from './project.module.css';

const startDelay = 300;

/** One layout for every project. The words and pictures come from src/content/projects.ts */
export function ProjectPage({ project }: { project: Project }) {
  const { title, description, roles, link, device, sections } = project;

  return (
    <>
      <article className={styles.project}>
        <ProjectBackground />
        <Section className={styles.header} as="section">
          <div
            className={styles.headerContent}
            style={cssProps({ initDelay: numToMs(startDelay) })}
          >
            <div className={styles.details}>
              <Heading className={styles.title} level={2} as="h1">
                {title}
              </Heading>
              <Text className={styles.description} size="xl" as="p">
                {description}
              </Text>
              {link && (
                <Button
                  secondary
                  iconHoverShift
                  className={styles.linkButton}
                  icon="chevron-right"
                  href={link.href}
                >
                  {link.label}
                </Button>
              )}
            </div>
            <ul className={styles.meta}>
              {roles.map((role, index) => (
                <li
                  className={styles.metaItem}
                  style={cssProps({ delay: numToMs(startDelay + 300 + index * 140) })}
                  key={role}
                >
                  <Text secondary>{role}</Text>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <section className={styles.section}>
          <Section className={styles.sectionInner} data-padding="top">
            <div
              className={styles.sectionContent}
              data-width="l"
              data-screens={device.type}
            >
              {device.type === 'laptop' ? (
                <ScreenRecording
                  reveal
                  screen={device.screens[0]}
                  video={device.video}
                  alt={device.alt}
                  sizes="(max-width: 696px) 100vw, (max-width: 1040px) 90vw, 80vw"
                />
              ) : (
                device.screens.map((screen, index) => (
                  <div className={styles.image} key={screen.src}>
                    <Image
                      reveal
                      eager={index === 0}
                      delay={300}
                      src={screen}
                      alt={`Screenshot ${index + 1} of ${title}`}
                      sizes="(max-width: 696px) 50vw, 375px"
                    />
                  </div>
                ))
              )}
            </div>
          </Section>
        </section>

        {sections.map(({ heading, text }, index) => (
          <section className={styles.section} data-light={index % 2 === 1} key={heading}>
            <Section className={styles.sectionInner} data-padding="both">
              <div className={styles.sectionContent} data-width="l">
                <div className={styles.textRow} data-width="m" data-justify="center">
                  <Heading className={styles.sectionHeading} as="h2" level={3}>
                    {heading}
                  </Heading>
                  {text.map(paragraph => (
                    <Text className={styles.sectionText} size="l" as="p" key={paragraph}>
                      {paragraph}
                    </Text>
                  ))}
                </div>
              </div>
            </Section>
          </section>
        ))}
      </article>
      <Footer />
    </>
  );
}

/** The picture behind the title. It moves slower than the page. */
function ProjectBackground() {
  const imageRef = useRef<HTMLDivElement>(null);

  useParallax(0.6, value => {
    imageRef.current?.style.setProperty('--offset', `${value}px`);
  });

  return (
    <Transition in timeout={msToNum(tokens.base.durationM)}>
      {({ visible }) => (
        <div className={styles.backgroundImage} data-visible={visible}>
          <div className={styles.backgroundImageElement} ref={imageRef}>
            <Image cover eager alt="" src={backgroundImage} sizes="100vw" />
          </div>
          <div className={styles.backgroundScrim} style={cssProps({ opacity: 0.7 })} />
        </div>
      )}
    </Transition>
  );
}
