'use client';

import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { useTheme } from './theme-provider';
import styles from './theme-toggle.module.css';

type ThemeToggleProps = { isMobile?: boolean; 'data-navbar-item'?: boolean };

export function ThemeToggle({ isMobile, ...rest }: ThemeToggleProps) {
  const maskId = `${useId()}theme-toggle-mask`;
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      iconOnly
      className={styles.toggle}
      data-mobile={isMobile}
      data-sound={theme === 'dark' ? 'light' : 'dark'}
      aria-label="Change between dark and light"
      onClick={toggleTheme}
      {...rest}
    >
      <svg aria-hidden className={styles.svg} width="38" height="38" viewBox="0 0 38 38">
        <defs>
          <mask id={maskId}>
            <circle className={styles.circle} data-mask cx="19" cy="19" r="13" />
            <circle className={styles.mask} cx="25" cy="14" r="9" />
          </mask>
        </defs>
        <path
          className={styles.path}
          d="M19 3v7M19 35v-7M32.856 11l-6.062 3.5M5.144 27l6.062-3.5M5.144 11l6.062 3.5M32.856 27l-6.062-3.5"
        />
        <circle
          className={styles.circle}
          mask={`url(#${maskId})`}
          cx="19"
          cy="19"
          r="12"
        />
      </svg>
    </Button>
  );
}
