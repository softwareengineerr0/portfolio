'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent } from 'react';
import { clamp } from '@/lib/utils';

/** Calls onChange with a value that grows slowly as the page scrolls */
export function useParallax(multiplier: number, onChange: (value: number) => void) {
  const reduceMotion = useReducedMotion();
  const handleChange = useEffectEvent(onChange);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const offset = Math.max(0, window.scrollY) * multiplier;
      handleChange(clamp(offset, -window.innerHeight, window.innerHeight));
    };

    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(frame);
    };
  }, [multiplier, reduceMotion]);
}
