// Primitivas de grabado para láminas tipo libro de biología:
// contornos con temblor de pluma, venación, trama (hatching) recortada y punteado.
import { mulberry32 } from '../core/random';

export type Pt = [number, number];
export type Rnd = () => number;

export const f = (n: number): string => n.toFixed(1);

/** Curva suave que pasa por los puntos (Catmull-Rom → Bézier). */
export function smooth(pts: Pt[], closed = false): string {
  if (pts.length < 2) return '';
  const n = pts.length;
  const get = (i: number): Pt => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

/** Añade temblor de pluma perpendicular al trazo. */
export function jitter(pts: Pt[], rnd: Rnd, amp = 0.6): Pt[] {
  return pts.map(([x, y], i) => (i === 0 || i === pts.length - 1 ? [x, y] : [x + (rnd() - 0.5) * amp * 2, y + (rnd() - 0.5) * amp * 2]));
}

/** Curva cuadrática muestreada (para nervaduras y tallos). */
export function quad(a: Pt, c: Pt, b: Pt, steps = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return out;
}

/**
 * Folíolo elíptico-acuminado en coordenadas locales: base en (0,0), ápice en (0,-L).
 * `asim` desplaza la lámina hacia un lado (folíolos laterales son asimétricos).
 */
export function leafletShape(L: number, W: number, opts: { asim?: number; acumen?: number; base?: number } = {}): { left: Pt[]; right: Pt[]; outline: string; halfWidth: (t: number) => number } {
  const asim = opts.asim ?? 0;
  const acumen = opts.acumen ?? 0.12;
  const baseT = opts.base ?? 0.9; // agudeza de la base (cuneada)
  const halfWidth = (t: number): number => {
    // perfil: base cuneada, máximo hacia el 55 %, ápice acuminado
    const body = Math.pow(Math.sin(Math.PI * Math.pow(t, baseT)), 1.15);
    const tip = t > 1 - acumen ? Math.pow((1 - t) / acumen, 1.6) : 1;
    return (W / 2) * body * (t > 1 - acumen ? Math.min(1, tip * 1.25 + 0.0) : 1);
  };
  const N = 36;
  const right: Pt[] = [], left: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const w = halfWidth(t);
    const bend = Math.sin(t * Math.PI) * L * 0.025; // ligera curvatura del eje
    right.push([bend + w * (1 + asim), -t * L]);
    left.push([bend - w * (1 - asim), -t * L]);
  }
  const outline = smooth([...right, ...left.slice(1, -1).reverse()], true);
  return { left, right, outline, halfWidth };
}

/** Líneas paralelas (trama) que cubren una caja, a un ángulo dado, como un único path. */
export function hatchLines(box: { x: number; y: number; w: number; h: number }, angleDeg: number, spacing: number, rnd: Rnd, wobble = 0.4): string {
  const a = (angleDeg * Math.PI) / 180;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const R = Math.hypot(box.w, box.h) / 2 + spacing;
  const dx = Math.cos(a), dy = Math.sin(a);
  const nx = -dy, ny = dx;
  let d = '';
  for (let s = -R; s <= R; s += spacing * (0.85 + rnd() * 0.3)) {
    const ox = cx + nx * s, oy = cy + ny * s;
    const j = (rnd() - 0.5) * wobble;
    d += `M${f(ox - dx * R)} ${f(oy - dy * R + j)}L${f(ox + dx * R)} ${f(oy + dy * R - j)}`;
  }
  return d;
}

/** Punteado (stippling) dentro de un círculo: densidad decreciente hacia afuera. */
export function stipple(cx: number, cy: number, r: number, n: number, rnd: Rnd, dot = 0.55): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const rr = r * Math.sqrt(rnd()) * (0.4 + 0.6 * rnd());
    const a = rnd() * Math.PI * 2;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    d += `M${f(x)} ${f(y)}h${f(dot)}`;
  }
  return d;
}

export { mulberry32 };
