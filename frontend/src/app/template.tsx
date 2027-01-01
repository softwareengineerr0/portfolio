import type { ReactNode } from 'react';
import styles from './template.module.css';

/** Fades every page in when someone opens it */
export default function Template({ children }: { children: ReactNode }) {
  return <div className={styles.page}>{children}</div>;
}
