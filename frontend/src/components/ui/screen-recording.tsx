'use client';

import { useReducedMotion } from 'motion/react';
import type { StaticImageData } from 'next/image';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';
import { useInViewport } from '@/hooks/use-in-viewport';
import { classes } from '@/lib/style';
import { Image } from './image';
import styles from './screen-recording.module.css';

type ScreenRecordingProps = HTMLAttributes<HTMLDivElement> & {
  /** The still picture, shown until the video plays */
  image: StaticImageData;
  video?: string;
  /** Describe what happens for people who can't see it */
  alt: string;
  sizes?: string;
  reveal?: boolean;
};

/** A silent screen video with a pause button. It only plays while you can see it. */
export function ScreenRecording({
  image,
  video,
  alt,
  sizes,
  reveal,
  className,
  ...rest
}: ScreenRecordingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewport = useInViewport(containerRef, { threshold: 0.2 });
  const hydrated = useHydrated();
  const reduceMotion = useReducedMotion();
  // null means the visitor didn't press the button yet
  const [choice, setChoice] = useState<boolean | null>(null);
  const [started, setStarted] = useState(false);
  const wanted = choice ?? !reduceMotion;

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !wanted || !inViewport) return;
    element.play().catch(() => setChoice(false));
    return () => element.pause();
  }, [wanted, inViewport]);

  return (
    <div className={classes(styles.recording, className)} ref={containerRef} {...rest}>
      <Image reveal={reveal} delay={300} eager src={image} alt={alt} sizes={sizes} />
      {video && (
        <video
          aria-hidden
          muted
          loop
          playsInline
          className={styles.video}
          data-visible={started}
          onPlaying={() => setStarted(true)}
          preload="none"
          ref={videoRef}
          src={video}
        />
      )}
      {video && hydrated && (
        <button
          type="button"
          className={styles.button}
          onClick={() => setChoice(!wanted)}
          aria-label={wanted ? 'Pause the video' : 'Play the video'}
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d={wanted ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z'} />
          </svg>
        </button>
      )}
    </div>
  );
}
