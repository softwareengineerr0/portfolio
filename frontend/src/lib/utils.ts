export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

/** Run a function at most once every `wait` milliseconds */
export function throttle<Args extends unknown[]>(
  func: (...args: Args) => void,
  wait: number,
) {
  let lastTime = 0;

  return (...args: Args) => {
    const now = Date.now();
    if (now - lastTime >= wait) {
      lastTime = now;
      func(...args);
    }
  };
}

/** Reading time in minutes, at least 1 */
export function readingTime(text: string) {
  const wordsPerMinute = 225;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}
