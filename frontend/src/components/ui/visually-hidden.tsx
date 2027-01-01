import type { ComponentPropsWithoutRef } from 'react';
import { classes } from '@/lib/style';
import styles from './visually-hidden.module.css';

/** Text that only screen readers can find */
export function VisuallyHidden({ className, ...rest }: ComponentPropsWithoutRef<'span'>) {
  return <span className={classes(styles.hidden, className)} data-hidden {...rest} />;
}

/** A link that shows only when someone reaches it with the Tab key */
export function SkipLink({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<'a'>) {
  return (
    <a className={classes(styles.hidden, className)} data-show-on-focus {...rest}>
      {children}
    </a>
  );
}
