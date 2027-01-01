'use client';

import { Button } from '@/components/ui/button';
import { DecoderText } from '@/components/ui/decoder-text';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import styles from './message-page.module.css';

type MessagePageProps = {
  title: string;
  summary: string;
  message: string;
  /** Without this, the button goes to the home page */
  onRetry?: () => void;
};

/** Used for "page not found" and for errors */
export function MessagePage({ title, summary, message, onRetry }: MessagePageProps) {
  return (
    <section className={styles.page}>
      <Transition in>
        {({ visible }) => (
          <div className={styles.text}>
            <Heading
              className={styles.title}
              data-visible={visible}
              level={0}
              as="h1"
              weight="bold"
            >
              {title}
            </Heading>
            <Heading
              className={styles.subheading}
              data-visible={visible}
              as="h2"
              level={4}
            >
              <DecoderText text={summary} start={visible} delay={300} />
            </Heading>
            <Text className={styles.description} data-visible={visible} as="p">
              {message}
            </Text>
            <Button
              secondary
              iconHoverShift
              className={styles.button}
              data-visible={visible}
              icon="chevron-right"
              {...(onRetry ? { onClick: onRetry } : { href: '/' })}
            >
              {onRetry ? 'Try again' : 'Back to homepage'}
            </Button>
          </div>
        )}
      </Transition>
    </section>
  );
}
