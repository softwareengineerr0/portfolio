'use client';

import { useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { DecoderText } from '@/components/ui/decoder-text';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import { useFormInput } from '@/hooks/use-form-input';
import { sendContactMessage } from '@/lib/contact';
import { cssProps, msToNum, numToMs } from '@/lib/style';
import { tokens } from '@/lib/theme';
import styles from './contact-form.module.css';

const { durationXS, durationS, durationM } = tokens.base;

// Keep these the same as in backend/app/schemas.py
const maxEmailLength = 254;
const maxMessageLength = 4096;

const getDelay = (duration: string, offset = '0ms', multiplier = 1) =>
  cssProps({
    delay: numToMs(Math.round(msToNum(offset) + msToNum(duration) * multiplier)),
  });

export function ContactForm() {
  const email = useFormInput();
  const message = useFormInput();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const isSending = status === 'sending';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const website = String(new FormData(event.currentTarget).get('website') ?? '');

    setStatus('sending');
    setError(null);

    const sendError = await sendContactMessage({
      email: email.value,
      message: message.value,
      website,
    });

    setError(sendError);
    setStatus(sendError ? 'idle' : 'sent');
  };

  return (
    <Section className={styles.contact}>
      <Transition unmount in={status !== 'sent'} timeout={1600}>
        {({ status: step }) => (
          <form className={styles.form} onSubmit={handleSubmit}>
            <Heading
              className={styles.title}
              data-status={step}
              level={3}
              as="h1"
              style={getDelay(durationXS, durationS, 0.3)}
            >
              <DecoderText text="Say hello" start={step !== 'exited'} delay={300} />
            </Heading>
            <Divider
              className={styles.divider}
              data-status={step}
              style={getDelay(durationXS, durationS, 0.4)}
            />
            <input
              className={styles.botkiller}
              name="website"
              aria-hidden
              tabIndex={-1}
              autoComplete="off"
            />
            <Input
              {...email}
              required
              className={styles.input}
              data-status={step}
              style={getDelay(durationXS, durationS)}
              autoComplete="email"
              label="Your email"
              type="email"
              name="email"
              maxLength={maxEmailLength}
            />
            <Input
              {...message}
              required
              multiline
              className={styles.input}
              data-status={step}
              style={getDelay(durationS, durationS)}
              autoComplete="off"
              label="Message"
              name="message"
              maxLength={maxMessageLength}
            />
            {error && (
              <div className={styles.formError} role="alert">
                <div className={styles.formErrorContent}>
                  <div className={styles.formErrorMessage}>
                    <Icon className={styles.formErrorIcon} icon="error" />
                    {error}
                  </div>
                </div>
              </div>
            )}
            <Button
              className={styles.button}
              data-status={step}
              data-sending={isSending}
              style={getDelay(durationM, durationS)}
              disabled={isSending}
              loading={isSending}
              loadingText="Sending..."
              icon="send"
              type="submit"
            >
              Send message
            </Button>
          </form>
        )}
      </Transition>
      <Transition unmount in={status === 'sent'}>
        {({ status: step }) => (
          <div className={styles.complete} role="status">
            <Heading
              level={3}
              as="h2"
              className={styles.completeTitle}
              data-status={step}
            >
              Message sent
            </Heading>
            <Text
              size="l"
              as="p"
              className={styles.completeText}
              data-status={step}
              style={getDelay(durationXS)}
            >
              Thank you! I’ll get back to you soon.
            </Text>
            <Button
              secondary
              iconHoverShift
              className={styles.completeButton}
              data-status={step}
              style={getDelay(durationM)}
              href="/"
              icon="chevron-right"
            >
              Back to homepage
            </Button>
          </div>
        )}
      </Transition>
      <Footer className={styles.footer} />
    </Section>
  );
}
