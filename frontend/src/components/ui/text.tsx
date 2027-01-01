import type { ElementType, HTMLAttributes } from 'react';
import { classes } from '@/lib/style';
import styles from './text.module.css';

type TextProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: 'xl' | 'l' | 'm' | 's' | 'xs';
  align?: 'auto' | 'start' | 'center';
  weight?: 'auto' | 'regular' | 'medium' | 'bold';
  secondary?: boolean;
};

export function Text({
  as: Component = 'span',
  size = 'm',
  align = 'auto',
  weight = 'auto',
  secondary,
  className,
  ...rest
}: TextProps) {
  return (
    <Component
      className={classes(styles.text, className)}
      data-align={align}
      data-size={size}
      data-weight={weight}
      data-secondary={secondary}
      {...rest}
    />
  );
}
