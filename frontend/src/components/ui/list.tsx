import type { HTMLAttributes, LiHTMLAttributes } from 'react';
import { classes } from '@/lib/style';
import styles from './list.module.css';

type ListProps = HTMLAttributes<HTMLElement> & { ordered?: boolean };

export function List({ ordered, className, ...rest }: ListProps) {
  const Element = ordered ? 'ol' : 'ul';
  return <Element className={classes(styles.list, className)} {...rest} />;
}

export function ListItem(props: LiHTMLAttributes<HTMLLIElement>) {
  return <li className={styles.item} {...props} />;
}
