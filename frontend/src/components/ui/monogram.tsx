import { useId, type ComponentPropsWithoutRef } from 'react';
import { classes } from '@/lib/style';
import styles from './monogram.module.css';

type MonogramProps = ComponentPropsWithoutRef<'svg'> & { highlight?: boolean };

/** The MU logo */
export function Monogram({ highlight, className, ...rest }: MonogramProps) {
  const clipId = `${useId()}monogram`;

  return (
    <svg
      aria-hidden
      className={classes(styles.monogram, className)}
      width="48"
      height="29"
      viewBox="0 0 48 29"
      {...rest}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M0 29V0h6l7 12 7-12h6v29h-6V11l-7 12-7-12v18H0Z" />
          <path d="M29 0h6v19l4 4h3V0h6v29H37l-8-8V0Z" />
        </clipPath>
      </defs>
      <rect clipPath={`url(#${clipId})`} width="100%" height="100%" />
      {highlight && (
        <g clipPath={`url(#${clipId})`}>
          <rect className={styles.highlight} width="100%" height="100%" />
        </g>
      )}
    </svg>
  );
}
