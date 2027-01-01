'use client';

import { useState } from 'react';
import profileImage from '@/assets/images/profile.jpg';
import { Button } from '@/components/ui/button';
import { DecoderText } from '@/components/ui/decoder-text';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Image } from '@/components/ui/image';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import { about } from '@/content/about';
import { useScrollToHash } from '@/hooks/use-scroll-to-hash';
import { classes } from '@/lib/style';
import styles from './profile.module.css';

type ProfileProps = { id: string; visible: boolean };

/** The About part of the home page */
export function Profile({ id, visible: sectionVisible }: ProfileProps) {
  const [focused, setFocused] = useState(false);
  const scrollToHash = useScrollToHash();
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.profile}
      onFocus={() => setFocused(true)}
      as="section"
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition in={sectionVisible || focused}>
        {({ visible }) => (
          <div className={styles.content}>
            <div className={classes(styles.column, styles.text)}>
              <Heading
                className={styles.title}
                data-visible={visible}
                level={3}
                as="h2"
                id={titleId}
              >
                <DecoderText text={about.title} start={visible} delay={500} />
              </Heading>
              <Heading className={styles.lead} data-visible={visible} level={4} as="p">
                {about.lead}
              </Heading>
              <Text className={styles.description} data-visible={visible} as="p">
                {about.text}
              </Text>
              <dl className={styles.facts} data-visible={visible}>
                {about.skills.map(({ label, value }) => (
                  <div className={styles.fact} key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <Button
                secondary
                className={styles.button}
                data-visible={visible}
                href="/#contact"
                onClick={event => {
                  event.preventDefault();
                  scrollToHash('#contact');
                }}
                icon="send"
              >
                Send me a message
              </Button>
            </div>
            <div className={styles.column}>
              <div className={styles.tag} aria-hidden>
                <Divider
                  notchWidth="64px"
                  notchHeight="8px"
                  collapsed={!visible}
                  collapseDelay={1000}
                />
                <div className={styles.tagText} data-visible={visible}>
                  About me
                </div>
              </div>
              <div className={styles.photo} data-visible={visible}>
                <div className={styles.image}>
                  <Image
                    reveal
                    delay={100}
                    src={profileImage}
                    sizes="(max-width: 696px) 100vw, 480px"
                    alt={about.photoDescription}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
}
