'use client';

import { useEffect } from 'react';
import { loadSounds, playSound } from '@/lib/sounds';

/** Plays the click sound for every button and link on the site */
export function SoundEffects() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const isTarget =
        event.target instanceof Element && event.target.closest('a[href], button');
      if (isTarget) playSound('click');
    };

    void loadSounds();
    document.addEventListener('click', handleClick, { capture: true });
    return () => document.removeEventListener('click', handleClick, { capture: true });
  }, []);

  return null;
}
