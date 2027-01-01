import type { ElementType, HTMLAttributes } from 'react';
import { classes } from '@/lib/style';
import styles from './heading.module.css';

const headingTags: ElementType[] = ['h1', 'h2', 'h3', 'h4', 'h5'];

type HeadingProps = HTMLAttributes<HTMLElement> & {
  /** Size of the heading, 0 is the biggest */
  level?: 0 | 1 | 2 | 3 | 4 | 5;
  /** The HTML tag, when it should differ from the size */
  as?: ElementType;
  align?: 'auto' | 'start' | 'center';
  weight?: 'regular' | 'medium' | 'bold';
};

export function Heading({
  level = 1,
  as,
  align = 'auto',
  weight = 'medium',
  className,
  ...rest
}: HeadingProps) {
  const Component = as ?? headingTags[Math.max(level, 1) - 1];

  return (
    <Component
      className={classes(styles.heading, className)}
      data-align={align}
      data-weight={weight}
      data-level={level}
      {...rest}
    />
  );
}
