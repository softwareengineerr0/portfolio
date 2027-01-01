'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, type RefObject } from 'react';
import { clamp } from '@/lib/utils';
import styles from './nav-signal.module.css';

/** The place of the line in the picture, and how far the signal swings from it */
const lineX = 14;
const swing = 9;
/** How much of the line next to a word is moving, in pixels */
const reach = 40;

/** A height between 0 and 1 around `center`, like a soft hill */
const hill = (y: number, center: number, size = reach) =>
  Math.exp(-(((y - center) / size) ** 2));

type NavSignalProps = {
  listRef: RefObject<HTMLElement | null>;
  /** The menu item that you are reading, or -1 */
  index: number;
};

/**
 * A live signal next to the menu. It is strong beside the current item, gets
 * stronger while you scroll and answers to the mouse.
 */
export function NavSignal({ listRef, index }: NavSignalProps) {
  const gradientId = `${useId()}signal`;
  const svgRef = useRef<SVGSVGElement>(null);
  const mainRef = useRef<SVGPathElement>(null);
  const echoRef = useRef<SVGPathElement>(null);
  const gradientRef = useRef<SVGLinearGradientElement>(null);
  const indexRef = useRef(index);
  const signalRef = useRef({
    center: -200,
    power: 0,
    energy: 0,
    hover: 0,
    hoverCenter: 0,
  });
  const reduceMotion = useReducedMotion();
  const stillIndex = reduceMotion ? index : null;

  useEffect(() => {
    indexRef.current = index;
    // A short, strong wave when the section changes
    signalRef.current.energy = 1;
  }, [index]);

  useEffect(() => {
    const list = listRef.current;
    const svg = svgRef.current;
    if (!list || !svg) return;

    const signal = signalRef.current;
    const links = [...list.querySelectorAll('a')];
    let centers: number[] = [];
    let height = 0;
    let hovered = -1;
    let frame = 0;
    let lastTime = 0;
    let lastScroll = window.scrollY;

    const draw = (time: number) => {
      const wave = (phase: number, size: number) => {
        let path = '';
        for (let y = 0; y <= height; y += 2) {
          const strength =
            signal.power * (1 + signal.energy * 0.5) * hill(y, signal.center) +
            signal.hover * 0.6 * hill(y, signal.hoverCenter, reach * 0.7);
          // The ends of the line stay still
          const edge = clamp(Math.min(y, height - y) / 24, 0, 1);
          const offset = (0.07 + Math.min(strength, 1.25)) * swing * size * edge;
          const shape =
            Math.sin(y * 0.33 - time * 7 + phase) * 0.6 +
            Math.sin(y * 0.13 + time * 4) * 0.4;
          path += `${y ? 'L' : 'M'}${(lineX + offset * shape).toFixed(1)} ${y}`;
        }
        return path;
      };

      mainRef.current?.setAttribute('d', wave(0, 1));
      echoRef.current?.setAttribute('d', wave(2, 0.6));
      gradientRef.current?.setAttribute('y1', String(signal.center - 85));
      gradientRef.current?.setAttribute('y2', String(signal.center + 85));
    };

    const update = (passed: number) => {
      const follow = (speed: number) => 1 - Math.exp(-passed * speed);
      const current = centers[indexRef.current];
      const isActive = current !== undefined;

      // The signal wakes up at the first section, so it doesn't fly in from the top
      if (isActive && signal.power < 0.02) signal.center = current;
      if (isActive) signal.center += (current - signal.center) * follow(5);
      signal.power += (Number(isActive) - signal.power) * follow(5);

      const scrolled = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      signal.energy = Math.max(
        signal.energy * (1 - follow(2.5)),
        Math.min(scrolled / 60, 1),
      );

      const isHovered = hovered !== -1 && hovered !== indexRef.current;
      if (isHovered && signal.hover < 0.02) signal.hoverCenter = centers[hovered];
      if (isHovered) {
        signal.hoverCenter += (centers[hovered] - signal.hoverCenter) * follow(9);
      }
      signal.hover += (Number(isHovered) - signal.hover) * follow(7);
    };

    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      // 60 pictures in a second are enough for a small line, also on faster screens
      const passed = lastTime ? now - lastTime : 0;
      if (passed && passed < 12) return;
      lastTime = now;
      if (!height) return;
      update(Math.min(passed, 60) / 1000);
      draw(now / 1000);
    };

    // The phone menu hides this list. Then the height is 0 and nothing is drawn.
    const measure = () => {
      height = list.offsetHeight;
      const { top } = list.getBoundingClientRect();
      centers = links.map(link => {
        const box = link.getBoundingClientRect();
        return box.top + box.height / 2 - top;
      });
      svg.setAttribute('height', String(height));
      svg.setAttribute('viewBox', `0 0 28 ${height}`);

      // Without animations, show a still picture at the current item
      if (stillIndex !== null && height) {
        const center = centers[stillIndex];
        Object.assign(signal, {
          center: center ?? -200,
          power: center === undefined ? 0 : 1,
          energy: 0,
        });
        draw(0);
      }
    };

    const handleOver = (event: Event) => {
      hovered = links.findIndex(link => link.contains(event.target as Node));
    };
    const handleLeave = () => (hovered = -1);

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    measure();
    list.addEventListener('pointerover', handleOver);
    list.addEventListener('pointerleave', handleLeave);
    if (stillIndex === null) frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      list.removeEventListener('pointerover', handleOver);
      list.removeEventListener('pointerleave', handleLeave);
    };
  }, [listRef, stillIndex]);

  return (
    <svg aria-hidden className={styles.signal} width="28" ref={svgRef}>
      <linearGradient
        id={gradientId}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        ref={gradientRef}
      >
        <stop className={styles.quiet} offset="0" />
        <stop className={styles.blue} offset="0.32" />
        <stop className={styles.strong} offset="0.5" />
        <stop className={styles.blue} offset="0.68" />
        <stop className={styles.quiet} offset="1" />
      </linearGradient>
      <path className={styles.echo} stroke={`url(#${gradientId})`} ref={echoRef} />
      <path className={styles.main} stroke={`url(#${gradientId})`} ref={mainRef} />
    </svg>
  );
}
