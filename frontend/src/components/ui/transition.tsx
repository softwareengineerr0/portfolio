'use client';

import { AnimatePresence, usePresence } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

export type TransitionStatus = 'entering' | 'entered' | 'exiting' | 'exited';

type TransitionState = { visible: boolean; status: TransitionStatus };

type TransitionProps = {
  children: (state: TransitionState) => ReactNode;
  /** Show or hide the content */
  in?: boolean;
  /** Remove the content from the page after it hides */
  unmount?: boolean;
  /** How long entering and leaving take, in milliseconds */
  timeout?: number | { enter: number; exit: number };
};

/**
 * Tells its children when they are appearing or leaving,
 * so CSS can animate them with data-visible or data-status.
 */
export function Transition({ in: show = false, unmount, ...rest }: TransitionProps) {
  return (
    <AnimatePresence>
      {(show || !unmount) && <TransitionContent key="content" show={show} {...rest} />}
    </AnimatePresence>
  );
}

type ContentProps = Omit<TransitionProps, 'in' | 'unmount'> & { show: boolean };

function TransitionContent({ children, show, timeout = 0 }: ContentProps) {
  const [status, setStatus] = useState<TransitionStatus>('exited');
  const [isPresent, safeToRemove] = usePresence();
  const enterTime = typeof timeout === 'object' ? timeout.enter : timeout;
  const exitTime = typeof timeout === 'object' ? timeout.exit : timeout;
  const isShown = show && isPresent;

  useEffect(() => {
    let timer = 0;

    const frame = requestAnimationFrame(() => {
      // Make the browser draw the hidden state first, so the animation can play
      void document.body.offsetHeight;

      if (isShown) {
        setStatus('entering');
        timer = window.setTimeout(() => setStatus('entered'), enterTime);
      } else {
        setStatus(current => (current === 'exited' ? current : 'exiting'));
        timer = window.setTimeout(() => {
          setStatus('exited');
          if (!isPresent) safeToRemove?.();
        }, exitTime);
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [isShown, isPresent, safeToRemove, enterTime, exitTime]);

  const visible = isShown && (status === 'entering' || status === 'entered');

  return children({ visible, status });
}
