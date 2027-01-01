import type { ComponentPropsWithoutRef } from 'react';
import { classes } from '@/lib/style';
import styles from './icon.module.css';

/** To add an icon, add a <symbol> to public/icons/icons.svg and its name here */
export type IconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'check'
  | 'chevron-right'
  | 'close'
  | 'copy'
  | 'download'
  | 'error'
  | 'github'
  | 'laptop'
  | 'link'
  | 'instagram'
  | 'linkedin'
  | 'menu'
  | 'person'
  | 'school'
  | 'send';

type IconProps = ComponentPropsWithoutRef<'svg'> & { icon: IconName; size?: number };

export function Icon({ icon, size = 24, className, ...rest }: IconProps) {
  return (
    <svg
      aria-hidden
      className={classes(styles.icon, className)}
      width={size}
      height={size}
      {...rest}
    >
      <use href={`/icons/icons.svg#${icon}`} />
    </svg>
  );
}
