'use client';

import { useReducedMotion, useSpring } from 'motion/react';
import { memo, useEffect, useRef, type HTMLAttributes } from 'react';
import { classes } from '@/lib/style';
import { VisuallyHidden } from './visually-hidden';
import styles from './decoder-text.module.css';

const glyphs = [
  ...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨー',
  ...'ラリルレロワヰヱヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ',
];

const randomGlyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];

type DecoderTextProps = HTMLAttributes<HTMLSpanElement> & {
  text: string;
  /** The animation waits until this is true */
  start?: boolean;
  /** Extra waiting time in milliseconds */
  delay?: number;
};

/** Text that starts as random Japanese letters and turns into the real words */
export const DecoderText = memo(function DecoderText({
  text,
  start = true,
  delay = 0,
  className,
  ...rest
}: DecoderTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const progress = useSpring(0, { stiffness: 8, damping: 5 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const letters = [...text];
    const spans = letters.map(() => document.createElement('span'));
    container.replaceChildren(...spans);

    const showLetter = (index: number) => {
      spans[index].className = styles.value;
      spans[index].textContent = letters[index];
    };

    if (reduceMotion) {
      letters.forEach((_, index) => showLetter(index));
      return;
    }

    const draw = (position: number) => {
      letters.forEach((_, index) => {
        if (index < position) {
          showLetter(index);
        } else if (position % 1 < 0.5) {
          spans[index].className = styles.glyph;
          spans[index].textContent = randomGlyph();
        }
      });
    };

    const stopListening = progress.on('change', draw);
    let timer = 0;

    if (start) {
      timer = window.setTimeout(() => progress.set(letters.length), delay);
      if (progress.get() > 0) draw(progress.get());
    }

    return () => {
      stopListening();
      clearTimeout(timer);
    };
  }, [progress, reduceMotion, start, delay, text]);

  return (
    <span className={classes(styles.text, className)} {...rest}>
      <VisuallyHidden className={styles.label}>{text}</VisuallyHidden>
      <span aria-hidden className={styles.content} ref={containerRef} />
    </span>
  );
});
