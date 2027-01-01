'use client';

import { useState, type FormEvent } from 'react';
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
import { playSound } from '@/lib/sounds';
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

type ContactFormProps = { id: string; visible: boolean };

/** The Contact part of the home page */
export function ContactForm({ id, visible }: ContactFormProps) {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;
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
    playSound('send');

    const sendError = await sendContactMessage({
      email: email.value,
      message: message.value,
      website,
    });

    setError(sendError);
    setStatus(sendError ? 'idle' : 'sent');
    playSound(sendError ? 'error' : 'sent');
  };

  // The browser calls this for every wrong field, but one sound is enough
  const handleInvalid = (event: FormEvent<HTMLFormElement>) => {
    const firstInvalid = event.currentTarget.querySelector(
      'input:invalid, textarea:invalid',
    );
    if (event.target === firstInvalid) playSound('error');
  };

  return (
    <Section
      className={styles.contact}
      onFocus={() => setFocused(true)}
      as="section"
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition
        unmount={status === 'sent'}
        in={(visible || focused) && status !== 'sent'}
        timeout={1600}
      >
        {({ status: step }) => (
          <form
            className={styles.form}
            onSubmit={handleSubmit}
            onInvalidCapture={handleInvalid}
          >
            <Heading
              className={styles.title}
              data-status={step}
              level={3}
              as="h2"
              id={titleId}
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
              data-sound="none"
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
              as="h3"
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
          </div>
        )}
      </Transition>
    </Section>
  );
}
