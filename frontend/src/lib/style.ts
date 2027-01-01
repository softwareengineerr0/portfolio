import type { CSSProperties } from 'react';

/** Screen sizes used by the design, in pixels */
export const media = {
  desktop: 2080,
  laptop: 1680,
  tablet: 1040,
  mobile: 696,
  mobileS: 400,
} as const;

export const pxToRem = (px: number) => `${px / 16}rem`;

/** Turn '300ms' into 300 */
export const msToNum = (ms: string) => Number(ms.replace('ms', ''));

/** Turn 300 into '300ms' */
export const numToMs = (num: number) => `${num}ms`;

type CssValue = string | number | undefined;

/**
 * Turn an object into CSS variables, so { delay: 300 } becomes --delay: 300ms.
 * The second value is for normal styles.
 */
export function cssProps(
  props: Record<string, CssValue>,
  style: CSSProperties = {},
): CSSProperties {
  const result: Record<string, CssValue> = {};

  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== 'number') {
      result[`--${key}`] = value;
    } else if (key === 'delay') {
      result[`--${key}`] = numToMs(value);
    } else if (key === 'opacity') {
      result[`--${key}`] = `${value * 100}%`;
    } else {
      result[`--${key}`] = `${value}px`;
    }
  }

  return { ...result, ...style } as CSSProperties;
}

/** Join class names and skip the empty ones */
export function classes(...names: Array<string | false | null | undefined>) {
  return names.filter(Boolean).join(' ');
}
