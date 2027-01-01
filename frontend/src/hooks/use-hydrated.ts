'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False on the server and true in the browser */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
