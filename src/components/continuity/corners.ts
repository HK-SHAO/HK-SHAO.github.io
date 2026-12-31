import { sample } from "./plot";

function corner(k: number, steps: number) {
  const n = 2 ** k;
  return sample(steps, (t) => {
    const u = 2 * Math.min(t, 1 - t) * 2 ** (-1 / n);
    const v = (1 - u ** n) ** (1 / n);
    return t <= 0.5 ? { x: u, y: v } : { x: v, y: u };
  });
}

export function curvature(n: number, x: number, y: number) {
  return ((n - 1) * (x * y) ** (n - 2)) / (x ** (2 * n - 2) + y ** (2 * n - 2)) ** 1.5;
}

export function profile(k: number) {
  const n = 2 ** k;
  const points = corner(k, 240);
  let s = 0;
  const curve = points.map(({ x, y }, i) => {
    const prev = points[i - 1];
    if (prev) s += Math.hypot(x - prev.x, y - prev.y);
    return { x, y, s, curvature: curvature(n, x, y) };
  });
  return curve.map((p) => ({ ...p, s: p.s / s }));
}

export function outline(k: number, w: number, h: number, r: number) {
  const points = corner(k, 40);
  return Array.from({ length: 4 }, (_, i) =>
    points.map(({ x, y }): [number, number] => {
      switch (i) {
        case 0:
          return [w - r + r * x, r - r * y];
        case 1:
          return [w - r + r * y, h - r + r * x];
        case 2:
          return [r - r * x, h - r + r * y];
        default:
          return [r - r * y, r - r * x];
      }
    }),
  ).flat();
}
