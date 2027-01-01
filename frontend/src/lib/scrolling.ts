let lastScroll = -Infinity;

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => (lastScroll = performance.now()), {
    passive: true,
  });
}

/** True while the page moves. Heavy drawing waits, so the scrolling stays smooth. */
export const isScrolling = () => performance.now() - lastScroll < 120;
