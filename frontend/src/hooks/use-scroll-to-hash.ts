'use client';

import { useReducedMotion } from 'motion/react';
import { useCallback } from 'react';

/** Scrolls smoothly to a section, for example '#details', and updates the address */
export function useScrollToHash() {
  const reduceMotion = useReducedMotion();

  return useCallback(
    (hash: string) => {
      const id = hash.split('#')[1];
      const target = id && document.getElementById(id);
      if (!target) return;

      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      target.focus({ preventScroll: true });
      window.history.replaceState(null, '', `#${id}`);
    },
    [reduceMotion],
  );
}
