'use client';

import { useEffect } from 'react';
import { playSound, type SoundName } from '@/lib/sounds';

const targets = 'a[href], button';

/**
 * Plays the hover and click sounds for the whole site, so new buttons and links
 * get a sound by themselves. To choose another one, write data-sound="name" on
 * the element. data-sound="none" means that the component plays its own sound.
 */
export function SoundEffects() {
  useEffect(() => {
    let hovered: Element | null = null;
    let lastHover = 0;

    const find = (event: Event) =>
      event.target instanceof Element ? event.target.closest<HTMLElement>(targets) : null;

    const handleOver = (event: PointerEvent) => {
      const element = find(event);
      if (element === hovered) return;
      hovered = element;

      // Not for fingers, and not too many when the mouse moves fast
      const now = performance.now();
      if (!element || event.pointerType !== 'mouse' || now - lastHover < 70) return;
      lastHover = now;

      const { sound, note } = element.dataset;
      if (sound === 'menu') playSound('menuHover', Number(note));
      else playSound('hover');
    };

    const handleClick = (event: MouseEvent) => {
      const element = find(event);
      if (!element) return;
      const { sound, note } = element.dataset;
      if (sound === 'none') return;
      playSound((sound as SoundName) ?? getClickSound(element), Number(note ?? 0));
    };

    document.addEventListener('pointerover', handleOver, { passive: true });
    document.addEventListener('click', handleClick, { capture: true });

    return () => {
      document.removeEventListener('pointerover', handleOver);
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  return null;
}

function getClickSound(element: HTMLElement): SoundName {
  if (!(element instanceof HTMLAnchorElement)) return 'tap';
  if (element.hasAttribute('download')) return 'download';
  if (element.target === '_blank') return 'open';
  return 'page';
}
