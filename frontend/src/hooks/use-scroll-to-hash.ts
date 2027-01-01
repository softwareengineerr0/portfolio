'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useCallback } from 'react';
import { clamp } from '@/lib/utils';

const stopEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
let stopCurrent: (() => void) | undefined;

/** Scrolls calmly to a position. It stops at once when the visitor scrolls or clicks. */
function glideTo(getTop: () => number) {
  stopCurrent?.();
  const start = window.scrollY;
  const distance = Math.abs(getTop() - start);

  const stop = () => {
    animation.stop();
    stopEvents.forEach(name => window.removeEventListener(name, stop));
  };

  // A longer way takes a little more time
  const animation = animate(0, 1, {
    duration: clamp(0.6 + distance / 5000, 0.7, 1.5),
    ease: [0.65, 0, 0.35, 1],
    onUpdate: progress => {
      window.scrollTo({
        top: start + (getTop() - start) * progress,
        behavior: 'instant',
      });
    },
    onComplete: () => stop(),
  });

  stopCurrent = stop;
  stopEvents.forEach(name => window.addEventListener(name, stop, { passive: true }));
}

/** Scrolls smoothly to a section, for example '#details', and updates the address */
export function useScrollToHash() {
  const reduceMotion = useReducedMotion();

  return useCallback(
    (hash: string) => {
      const id = hash.split('#')[1];
      const target = id && document.getElementById(id);
      if (!target) return;

      if (reduceMotion) target.scrollIntoView({ behavior: 'instant' });
      else glideTo(() => target.getBoundingClientRect().top + window.scrollY);

      target.focus({ preventScroll: true });
      window.history.replaceState(null, '', `#${id}`);
    },
    [reduceMotion],
  );
}
