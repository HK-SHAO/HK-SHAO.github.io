export type Point = readonly [number, number];
export const ink = "var(--plot)";
export const seam = "var(--accent)";
export const muted = "var(--muted)";

export function sample<T>(steps: number, point: (t: number, i: number) => T) {
  return Array.from({ length: steps + 1 }, (_, i) => point(i / steps, i));
}

export function path(points: Point[], color = ink, width = 2, dashed = false) {
  const d = points.map(([x, y]) => x.toFixed(2) + " " + y.toFixed(2)).join("L");
  return `<path d="M${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${dashed ? 'stroke-dasharray="4 5"' : ""}/>`;
}

export function dot(x: number, y: number, r = 4.5, color = seam, stroke = "var(--well)") {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${stroke}" stroke-width="1.75"/>`;
}

export function label(x: number, y: number, str: string | number, anchor = "middle") {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${muted}" font-size="12">${str}</text>`;
}

export function choices(root: Element, initial: number, change: (index: number) => void) {
  const buttons = root.querySelectorAll("button");
  function select(index: number) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    change(index);
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
  select(initial);
}

export function plot(root: HTMLElement, draw: (w: number, h: number) => string) {
  const svg = root.querySelector<SVGSVGElement>('svg[role="img"]')!;
  function paint() {
    const { width, height } = svg.getBoundingClientRect();
    if (!width || !height) return;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = draw(width, height);
  }
  root.hidden = false;
  new ResizeObserver(paint).observe(svg);
  return paint;
}
