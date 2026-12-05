// Kit de grabado compartido por todas las láminas (el oficio de la hoja del Fig. 1):
// sólidos de revolución con trama que sigue la forma, aguada difusa (nunca relleno plano),
// sombras de suelo tramadas y llamadas en cursiva con línea guía.
// Clases de trazo (estilos globales en components.css): gr-contorno, gr-linea, gr-linea--fina,
// gr-fina, gr-vapor, gr-trama, gr-trama--fina, gr-trama--liquido, gr-punteado, gr-texto.
import { smooth, jitter, hatchLines, stipple, mulberry32, f, quad, leafletShape, type Pt, type Rnd } from './engrave';

export { smooth, jitter, hatchLines, stipple, mulberry32, f, quad, leafletShape, type Pt, type Rnd };

export interface Perfil {
  /** Medio perfil (radio, y) desde el borde superior hasta el pie. */
  pts: [number, number][];
  /** Índice del último punto del recipiente (para el volumen del líquido). */
  caliz: number;
  /** Nivel del líquido (y). */
  nivel: number;
  cx: number;
}

/** Contorno cerrado de un sólido de revolución a partir de su medio perfil (esquinas sin redondear). */
export function silueta(p: Perfil, rnd: Rnd, temblor = 0.35): string {
  const der: Pt[] = p.pts.map(([r, y]) => [p.cx + r, y]);
  const izq = p.pts.map(([r, y]): Pt => [p.cx - r, y]).reverse();
  return smooth(jitter(der, rnd, temblor)) + smooth(jitter(izq, rnd, temblor)).replace(/^M/, 'L') + 'Z';
}

/** Interior del recipiente (para recortar el líquido). */
export function interior(p: Perfil, grosor = 3): string {
  const pts = p.pts.slice(0, p.caliz + 1);
  const der: Pt[] = pts.map(([r, y]) => [p.cx + Math.max(0, r - grosor), y + 1]);
  const izq = pts.map(([r, y]): Pt => [p.cx - Math.max(0, r - grosor), y + 1]).reverse();
  return smooth(der) + smooth(izq).replace(/^M/, 'L') + 'Z';
}

/** Radio del perfil a una altura y (interpolación lineal). */
export function radioEn(p: Perfil, y: number): number {
  for (let i = 0; i < p.pts.length - 1; i++) {
    const [r0, y0] = p.pts[i], [r1, y1] = p.pts[i + 1];
    if ((y >= y0 && y <= y1) || (y <= y0 && y >= y1)) return r0 + ((y - y0) / (y1 - y0 || 1)) * (r1 - r0);
  }
  return p.pts[0][0];
}

/**
 * Trama de forma: líneas que siguen la curvatura del sólido (x = cx + r(y)·u),
 * más apretadas hacia el filo en sombra, como en el grabado a buril.
 */
export function tramaDeForma(p: Perfil, u0: number, u1: number, n: number, y0: number, y1: number, rnd: Rnd, curva = 1.6): string {
  let d = '';
  for (let k = 0; k < n; k++) {
    const t = Math.pow(k / Math.max(1, n - 1), 1 / curva);
    const u = u0 + (u1 - u0) * t;
    const pts: Pt[] = [];
    const a = y0 + rnd() * 6, b = y1 - rnd() * 6;
    for (let i = 0; i <= 14; i++) { const y = a + ((b - a) * i) / 14; pts.push([p.cx + radioEn(p, y) * u, y]); }
    d += smooth(jitter(pts, rnd, 0.25));
  }
  return d;
}

/** Arcos horizontales de contorno (cruzan la trama de forma en la mitad en sombra). */
export function arcosDeForma(p: Perfil, y0: number, y1: number, paso: number, rnd: Rnd, a0 = 0.05, a1 = 0.45): string {
  let d = '';
  for (let y = y0; y < y1; y += paso * (0.85 + rnd() * 0.3)) {
    const r = radioEn(p, y);
    const pts: Pt[] = [];
    for (let i = 0; i <= 10; i++) { const a = (a0 + (a1 - a0) * (i / 10)) * Math.PI; pts.push([p.cx + Math.cos(a) * r, y + Math.sin(a) * r * 0.14]); }
    d += smooth(jitter(pts, rnd, 0.25));
  }
  return d;
}

/** Elipse de una boca/superficie: mitad delantera firme, trasera fina. */
export function elipse(cx: number, y: number, r: number, rnd: Rnd, clsFrente = 'gr-linea', clsFondo = 'gr-fina', achat = 0.15): string {
  const ry = r * achat;
  const arco = (a0: number, a1: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= 18; i++) { const a = a0 + ((a1 - a0) * i) / 18; out.push([cx + Math.cos(a) * r, y + Math.sin(a) * ry]); }
    return out;
  };
  return `<path data-trazo class="${clsFondo}" d="${smooth(jitter(arco(Math.PI, Math.PI * 2), rnd, 0.25))}"/>`
    + `<path data-trazo class="${clsFrente}" d="${smooth(jitter(arco(0, Math.PI), rnd, 0.25))}"/>`;
}

/** Sombra proyectada en el suelo: trama horizontal dentro de una elipse + línea de tierra. */
export function sombraSuelo(id: string, cx: number, suelo: number, r: number, rnd: Rnd, dx = 18): { defs: string; body: string } {
  const cid = `${id}-suelo`;
  return {
    defs: `<clipPath id="${cid}"><ellipse cx="${cx + dx}" cy="${suelo}" rx="${r}" ry="${r * 0.13}"/></clipPath>`,
    body: `<g data-trama clip-path="url(#${cid})"><path class="gr-trama" d="${hatchLines({ x: cx + dx - r, y: suelo - r * 0.14, w: r * 2, h: r * 0.28 }, 0, 2.2, rnd, 0.3)}"/></g>`
      + `<path data-trazo class="gr-fina" d="M${f(cx - r * 1.2)} ${f(suelo + 0.5)}h${f(r * 2.6)}"/>`,
  };
}

/** Filtro de aguada: mancha de acuarela de borde irregular y difuso. */
export function filtroAguada(id: string, escala = 14, desenfoque = 3, semilla = 7): string {
  return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="${semilla}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${escala}"/><feGaussianBlur stdDeviation="${desenfoque}"/></filter>`;
}

/** Aguada tenue sobre una forma (iluminación del grabado). */
export function aguada(d: string, filtro: string, color = 'var(--ambar-luz)', opacidad = 0.22): string {
  return `<path data-aparece d="${d}" fill="${color}" opacity="${opacidad}" filter="url(#${filtro})"/>`;
}

/** Trama paralela recortada a una forma (clip ya definido). */
export function tramaEn(clip: string, caja: { x: number; y: number; w: number; h: number }, angulo: number, paso: number, rnd: Rnd, cls = 'gr-trama'): string {
  return `<g data-trama clip-path="url(#${clip})"><path class="${cls}" d="${hatchLines(caja, angulo, paso, rnd)}"/></g>`;
}

/** Llamada en cursiva con línea guía (como «nectarios extraflorales» del Fig. 1). */
export function llamada(desde: Pt, hasta: Pt, texto: string[], ancla: 'start' | 'end' = 'start', interlinea = 21): string {
  const [x0, y0] = desde, [x1, y1] = hasta;
  const c: Pt = [x0 + (x1 - x0) * 0.55, y0 + (y1 - y0) * 0.1];
  const tx = x1 + (ancla === 'start' ? 5 : -5);
  return `<g data-aparece class="gr-llamada">
    <circle cx="${f(x0)}" cy="${f(y0)}" r="1.6" fill="var(--tinta)"/>
    <path d="M${f(x0)} ${f(y0)}Q${f(c[0])} ${f(c[1])} ${f(x1)} ${f(y1)}" fill="none" stroke="var(--tinta)" stroke-width=".7"/>
    <text x="${f(tx)}" y="${f(y1 + 4)}" text-anchor="${ancla}" class="gr-texto">${texto.map((t, i) => `<tspan x="${f(tx)}" dy="${i ? interlinea : 0}">${t}</tspan>`).join('')}</text>
  </g>`;
}

/** Cinta de borde paralelo a un eje (para tallos, peciolos, cáscaras): devuelve los dos bordes. */
export function bordes(eje: Pt[], ancho: (t: number) => number): { a: Pt[]; b: Pt[]; forma: string } {
  const off = (s: number): Pt[] => eje.map((p, i) => {
    const q = eje[Math.min(i + 1, eje.length - 1)], r = eje[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], len = Math.hypot(dx, dy) || 1;
    const w = s * ancho(i / Math.max(1, eje.length - 1));
    return [p[0] - (dy / len) * w, p[1] + (dx / len) * w];
  });
  const a = off(1), b = off(-1);
  return { a, b, forma: smooth(a) + smooth(b.slice().reverse()).replace(/^M/, 'L') + 'Z' };
}

/**
 * Abeja de perfil en coordenadas locales (cabeza hacia −x, abdomen hacia +x, ~110 × 70):
 * tórax velloso punteado, abdomen anillado con trama y aguada, alas con venas, patas con cerdas.
 * `filtro` es el id de un filtroAguada definido en la lámina.
 */
export function abeja(id: string, rnd: Rnd, filtro: string): string {
  let ab = '';
  const abd = 'M8 0c2-12 34-16 42-2c6 10-6 22-22 22c-14 0-22-8-20-20Z';
  ab += `<clipPath id="${id}-abd"><path d="${abd}"/></clipPath>`;
  ab += aguada(abd, filtro, 'var(--ambar)', 0.28);
  ab += `<g data-trama clip-path="url(#${id}-abd)"><path class="gr-trama" d="${hatchLines({ x: 6, y: -16, w: 50, h: 40 }, 70, 1.5, rnd)}"/><path class="gr-trama gr-trama--fina" d="${hatchLines({ x: 26, y: 2, w: 30, h: 22 }, -30, 1.7, rnd)}"/></g>`;
  ab += `<path data-trazo class="gr-linea" d="${abd}"/>`;
  ab += `<path data-trazo class="gr-fina" d="M18 -9q-4 12 2 26M28 -11q-4 14 2 31M38 -10q-3 13 2 28M46 -6q-2 9 1 18"/>`;
  // tórax: punteado denso (vello)
  ab += `<ellipse data-trazo class="gr-linea" cx="-6" cy="2" rx="14" ry="12"/><path data-trama class="gr-punteado" d="${stipple(-6, 2, 12, 110, rnd, 0.45)}"/>`;
  // cabeza con ojo compuesto
  ab += `<ellipse data-trazo class="gr-linea" cx="-26" cy="4" rx="8" ry="9.5"/><ellipse data-trazo class="gr-fina" cx="-27" cy="1" rx="3.6" ry="5.6"/><path data-trama class="gr-trama" d="${hatchLines({ x: -31, y: -5, w: 8, h: 12 }, 30, 1.2, rnd)}" clip-path="url(#${id}-ojo)"/>`;
  ab += `<clipPath id="${id}-ojo"><ellipse cx="-27" cy="1" rx="3.6" ry="5.6"/></clipPath>`;
  // antenas acodadas
  ab += `<path data-trazo class="gr-fina" d="M-30 -4l-6 -8l-12 -2M-27 -5l-2 -11l-12 -6"/>`;
  // alas: anterior y posterior, translúcidas con venas
  ab += `<path data-trazo class="gr-linea gr-linea--fina" d="M-4 -8c10 -16 46 -26 58 -18c6 6 -20 18 -58 18Z"/>`;
  ab += `<path data-trazo class="gr-fina" d="M0 -9c16 -8 34 -14 46 -14M6 -10l18 -10M18 -12l10 -8M-2 -8c12 -4 26 -4 40 -2"/>`;
  ab += `<path data-trazo class="gr-fina" d="M2 -6c12 -6 34 -8 40 -2c2 4 -20 8 -40 2Z"/>`;
  // patas articuladas con cerdas
  ab += `<path data-trazo class="gr-fina" d="M-14 10l-6 12l-8 6M-6 13l-2 14l-6 9M2 12l8 12l2 12"/>`;
  let cerdas = '';
  for (const [x, y] of [[-20, 22], [-8, 27], [10, 24], [12, 34]] as const) cerdas += `M${x} ${y}l2 1.5M${x + 1} ${y + 3}l2 1.5`;
  ab += `<path data-trama class="gr-trama" d="${cerdas}"/>`;
  return ab;
}
