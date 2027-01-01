type Circle = { x: number; y: number; radius: number };

/**
 * The liquid neck between two circles, as an SVG path. It gets thinner when they
 * move apart, and breaks at `reach`. Real shapes stay sharp and are much faster on
 * phones than a blur filter.
 */
export function getLiquidNeck(from: Circle, to: Circle, reach: number) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const { radius: r1 } = from;
  const { radius: r2 } = to;
  const left = 1 - distance / reach;
  // Half of the width in the middle
  const middle = Math.min(r1, r2) * 0.9 * Math.max(left, 0) ** 1.3;
  if (middle < 1.2 || distance <= Math.abs(r1 - r2) + 1) return '';

  // From here on, x goes along the line between the circles and y goes across it
  const cos = (to.x - from.x) / distance;
  const sin = (to.y - from.y) / distance;
  const place = (x: number, y: number) =>
    `${(from.x + x * cos - y * sin).toFixed(1)} ${(from.y + x * sin + y * cos).toFixed(1)}`;

  // Where the neck leaves the circles. It opens wider when they are close.
  const opening = 0.55 + 0.75 * left;
  const x1 = Math.cos(opening) * r1;
  const y1 = Math.max(Math.sin(opening) * r1, middle);
  const x2 = distance - Math.cos(opening) * r2;
  const y2 = Math.max(Math.sin(opening) * r2, middle);
  const center = (x1 + x2) / 2;
  const half = Math.max((x2 - x1) / 2, 0);

  // The handles follow the edge of each circle, and never cross the middle line
  const getHandle = (y: number) =>
    Math.min((y - middle) / Math.cos(opening), (half * 0.9) / Math.sin(opening));
  const handle1 = getHandle(y1);
  const handle2 = getHandle(y2);
  const hx1 = x1 + Math.sin(opening) * handle1;
  const hy1 = y1 - Math.cos(opening) * handle1;
  const hx2 = x2 - Math.sin(opening) * handle2;
  const hy2 = y2 - Math.cos(opening) * handle2;
  const soft = half * 0.4;

  return (
    `M${place(x1, y1)}` +
    `C${place(hx1, hy1)} ${place(center - soft, middle)} ${place(center, middle)}` +
    `C${place(center + soft, middle)} ${place(hx2, hy2)} ${place(x2, y2)}` +
    `L${place(x2, -y2)}` +
    `C${place(hx2, -hy2)} ${place(center + soft, -middle)} ${place(center, -middle)}` +
    `C${place(center - soft, -middle)} ${place(hx1, -hy1)} ${place(x1, -y1)}Z`
  );
}
