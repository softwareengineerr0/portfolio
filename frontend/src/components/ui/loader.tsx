'use client';

import { useReducedMotion } from 'motion/react';
import type { HTMLAttributes } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';
import { classes, cssProps } from '@/lib/style';
import { Text } from './text';
import styles from './loader.module.css';

type LoaderProps = HTMLAttributes<HTMLElement> & {
  width?: number;
  height?: number;
  text?: string;
  center?: boolean;
};

export function Loader({
  className,
  style,
  width = 32,
  height = 4,
  text = 'Loading...',
  center,
  ...rest
}: LoaderProps) {
  const reduceMotion = useReducedMotion();
  // The server doesn't know this setting, so check it only in the browser
  const isHydrated = useHydrated();

  if (isHydrated && reduceMotion) {
    return (
      <Text className={classes(styles.text, className)} weight="medium" {...rest}>
        {text}
      </Text>
    );
  }

  return (
    <div
      className={classes(styles.loader, className)}
      data-center={center}
      style={cssProps({ width, height }, style)}
      {...rest}
    >
      <div className={styles.span} />
    </div>
  );
}
