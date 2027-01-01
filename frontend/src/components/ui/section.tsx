import type { ElementType, HTMLAttributes, Ref } from 'react';
import { classes } from '@/lib/style';
import styles from './section.module.css';

type SectionProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  ref?: Ref<HTMLElement>;
};

/** Keeps the content centred with the same space on both sides */
export function Section({ as: Component = 'div', className, ...rest }: SectionProps) {
  return <Component className={classes(styles.section, className)} {...rest} />;
}
