import type { HTMLAttributes } from 'react';
import { classes, cssProps, numToMs } from '@/lib/style';
import styles from './divider.module.css';

type DividerProps = HTMLAttributes<HTMLDivElement> & {
  lineWidth?: string;
  lineHeight?: string;
  notchWidth?: string;
  notchHeight?: string;
  collapsed?: boolean;
  collapseDelay?: number;
};

export function Divider({
  lineWidth = '100%',
  lineHeight = '2px',
  notchWidth = '90px',
  notchHeight = '10px',
  collapsed = false,
  collapseDelay = 0,
  className,
  style,
  ...rest
}: DividerProps) {
  return (
    <div
      className={classes(styles.divider, className)}
      style={cssProps(
        {
          lineWidth,
          lineHeight,
          notchWidth,
          notchHeight,
          collapseDelay: numToMs(collapseDelay),
        },
        style,
      )}
      {...rest}
    >
      <div className={styles.line} data-collapsed={collapsed} />
      <div
        className={styles.notch}
        data-collapsed={collapsed}
        style={cssProps({ collapseDelay: numToMs(collapseDelay + 160) })}
      />
    </div>
  );
}
