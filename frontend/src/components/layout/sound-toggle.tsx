'use client';

import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { areSoundsOn, subscribeToSounds, toggleSounds } from '@/lib/sounds';
import styles from './sound-toggle.module.css';

type SoundToggleProps = { isMobile?: boolean; 'data-navbar-item'?: boolean };

/** Turns the sounds of the site on and off. The browser remembers it. */
export function SoundToggle({ isMobile, ...rest }: SoundToggleProps) {
  const isOn = useSyncExternalStore(subscribeToSounds, areSoundsOn, () => true);
  const label = isOn ? 'Turn sounds off' : 'Turn sounds on';

  return (
    <Button
      iconOnly
      className={styles.toggle}
      data-mobile={isMobile}
      data-sound="none"
      aria-label={label}
      title={label}
      onClick={toggleSounds}
      {...rest}
    >
      <svg
        aria-hidden
        className={styles.svg}
        data-on={isOn}
        width="38"
        height="38"
        viewBox="0 0 38 38"
      >
        <path className={styles.speaker} d="M8 15.5h4.5L19 10v18l-6.5-5.5H8z" />
        <path className={styles.wave} d="M23.5 15.5a5 5 0 0 1 0 7" />
        <path className={styles.wave} d="M27 12a10 10 0 0 1 0 14" />
        <path className={styles.cross} d="M24 15.5l7 7" />
        <path className={styles.cross} d="M31 15.5l-7 7" />
      </svg>
    </Button>
  );
}
