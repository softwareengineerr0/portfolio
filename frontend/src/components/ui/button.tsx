'use client';

import NextLink from 'next/link';
import type { ElementType, HTMLAttributes, MouseEvent } from 'react';
import { classes } from '@/lib/style';
import { Icon, type IconName } from './icon';
import { Loader } from './loader';
import { Transition } from './transition';
import styles from './button.module.css';

type ButtonProps = Omit<HTMLAttributes<HTMLElement>, 'onClick'> & {
  /** With a link it becomes an <a>, without one it is a <button> */
  href?: string;
  /** Save the file of the link with this name, instead of opening a page */
  download?: string;
  as?: ElementType;
  type?: 'button' | 'submit';
  secondary?: boolean;
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  icon?: IconName;
  iconEnd?: IconName;
  iconHoverShift?: boolean;
  iconOnly?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

export function Button({
  href,
  download,
  as,
  type = 'button',
  className,
  secondary,
  disabled,
  loading,
  loadingText = 'loading',
  icon,
  iconEnd,
  iconHoverShift,
  iconOnly,
  children,
  ...rest
}: ButtonProps) {
  const isExternal = href?.includes('://');
  const isButton = !href && !as;
  const Component: ElementType =
    as ?? (isButton ? 'button' : isExternal || download ? 'a' : NextLink);

  return (
    <Component
      className={classes(styles.button, className)}
      data-loading={loading}
      data-icon-only={iconOnly}
      data-secondary={secondary}
      data-icon={icon}
      {...(isButton && { type, disabled })}
      {...(href && { href, download })}
      {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    >
      {icon && (
        <Icon
          className={styles.icon}
          data-start={!iconOnly}
          data-shift={iconHoverShift}
          icon={icon}
        />
      )}
      {children && <span className={styles.text}>{children}</span>}
      {iconEnd && (
        <Icon
          className={styles.icon}
          data-end={!iconOnly}
          data-shift={iconHoverShift}
          icon={iconEnd}
        />
      )}
      <Transition unmount in={loading}>
        {({ visible }) => (
          <Loader className={styles.loader} text={loadingText} data-visible={visible} />
        )}
      </Transition>
    </Component>
  );
}
