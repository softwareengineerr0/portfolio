'use client';

import { useSyncExternalStore } from 'react';

const serverSize = { width: 1280, height: 800 };
let currentSize = serverSize;

function getSize() {
  const { innerWidth, innerHeight } = window;
  if (currentSize.width !== innerWidth || currentSize.height !== innerHeight) {
    currentSize = { width: innerWidth, height: innerHeight };
  }
  return currentSize;
}

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

export function useWindowSize() {
  return useSyncExternalStore(subscribe, getSize, () => serverSize);
}
