export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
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
