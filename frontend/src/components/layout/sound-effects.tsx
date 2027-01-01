'use client';

import { useEffect } from 'react';
import { loadSounds, playSound } from '@/lib/sounds';

const findTarget = (event: Event) =>
  event.target instanceof Element ? event.target.closest('a[href], button') : null;

/** Plays the hover and click sounds for every button and link on the site */
export function SoundEffects() {
  useEffect(() => {
    let hovered: Element | null = null;
    let lastHover = 0;

    const handleOver = (event: PointerEvent) => {
      const element = findTarget(event);
      if (element === hovered) return;
      hovered = element;

      // Not for fingers, and not too many when the mouse moves fast
      const now = performance.now();
      if (!element || event.pointerType !== 'mouse' || now - lastHover < 70) return;
      lastHover = now;
      playSound('hover');
    };

    const handleClick = (event: MouseEvent) => {
      if (findTarget(event)) playSound('click');
    };

    void loadSounds();
    document.addEventListener('pointerover', handleOver, { passive: true });
    document.addEventListener('click', handleClick, { capture: true });

    return () => {
      document.removeEventListener('pointerover', handleOver);
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  return null;
}
