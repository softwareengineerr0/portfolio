'use client';

import { useEffect, useState, type RefObject } from 'react';

/** True while the element is on screen. With `once`, it stays true after the first time. */
export function useInViewport(
  ref: RefObject<Element | null>,
  { once = false, threshold = 0 }: { once?: boolean; threshold?: number } = {},
) {
  const [inViewport, setInViewport] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { threshold },
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, once, threshold]);

  return inViewport;
}
