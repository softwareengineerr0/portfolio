'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useInViewport } from '@/hooks/use-in-viewport';
import { classes } from '@/lib/style';
import { VisuallyHidden } from './visually-hidden';
import styles from './count-up.module.css';

type CountUpProps = {
  /** A number with optional text after it, for example '95.2%' */
  value: string;
  /** Extra waiting time in milliseconds */
  delay?: number;
  className?: string;
};

/** A number that counts from 0 to its value when you reach it */
export function CountUp({ value, delay = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const visible = useInViewport(ref, { once: true, threshold: 1 });

  useEffect(() => {
    const element = numberRef.current;
    if (!element) return;

    const number = parseFloat(value);
    const unit = value.replace(/^[\d.]+/, '');
    const decimals = value.match(/\.(\d+)/)?.[1].length ?? 0;
    const show = (current: number) => {
      element.textContent = `${current.toFixed(decimals)}${unit}`;
    };

    if (reduceMotion) {
      show(number);
      return;
    }

    show(0);
    if (!visible) return;

    const animation = animate(0, number, {
      duration: 2,
      delay: delay / 1000,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: show,
    });
    return () => animation.stop();
  }, [value, delay, visible, reduceMotion]);

  return (
    <span className={classes(styles.container, className)} ref={ref}>
      <VisuallyHidden>{value}</VisuallyHidden>
      {/* Keeps the space of the final number, so nothing moves while it counts */}
      <span aria-hidden className={styles.space}>
        {value}
      </span>
      <span aria-hidden className={styles.number} ref={numberRef} />
    </span>
  );
}
