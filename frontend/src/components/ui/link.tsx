import NextLink from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import { classes } from '@/lib/style';
import styles from './link.module.css';

type LinkProps = ComponentPropsWithoutRef<'a'> & { href: string; secondary?: boolean };

/** A text link. Links to other websites open in a new tab. */
export function Link({ href, secondary, className, ...rest }: LinkProps) {
  const isExternal = href.includes('://');

  const props = {
    className: classes(styles.link, className),
    'data-secondary': secondary,
    ...rest,
  };

  if (isExternal) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
  }

  return <NextLink href={href} {...props} />;
}
