// Láminas de cristalería para la carta (Cap. IX), con el mismo oficio que la hoja del Fig. 1:
// contorno con temblor de pluma, trama paralela y cruzada recortada a la pieza, aguada difusa
// (nunca relleno plano) y llamadas en cursiva con línea guía.
import { smooth, jitter, hatchLines, stipple, mulberry32, f, type Pt, type Rnd, type Perfil, silueta, interior, radioEn, tramaDeForma, elipse, sombraSuelo as sombraSueloBase, llamada } from './grabado';

const sombraSuelo = (id: string, cx: number, r: number, rnd: Rnd, dx = 18): { defs: string; body: string } => sombraSueloBase(id, cx, SUELO, r, rnd, dx);

const W = 400, H = 360;
const SUELO = 330;

/** Sombreado del vidrio: banda de trama a la derecha, trama cruzada en el filo, brillo a la izquierda. */
function sombreadoVidrio(id: string, p: Perfil, clip: string, rnd: Rnd, top: number, bottom: number, rMax: number): { defs: string; body: string } {
  const g = `${id}-filo`;
  const defs2 = '';
  const defs0 = `<linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff"/></linearGradient>`
    + `<mask id="${g}-m" maskContentUnits="userSpaceOnUse"><rect x="${p.cx}" y="${top}" width="${rMax}" height="${bottom - top}" fill="url(#${g})"/></mask>`;
  const body = `<g data-trama clip-path="url(#${clip})">`
    + `<path class="gr-trama" d="${tramaDeForma(p, 0.5, 0.97, 9, top + 4, bottom - 4, rnd)}"/>`
    + `<path class="gr-trama gr-trama--fina" mask="url(#${g}-m)" d="${hatchLines({ x: p.cx, y: top, w: rMax, h: bottom - top }, 30, 3.4, rnd)}"/>`
    + `<path class="gr-trama gr-trama--fina" d="${tramaDeForma(p, -0.97, -0.84, 3, top + 8, bottom - 8, rnd, 1)}"/>`
    + `</g>`;
  return { defs: defs0 + defs2, body };
}

/** Líquido: aguada ámbar difusa + trama horizontal suave, recortado al cáliz y bajo el nivel. */
function liquido(id: string, p: Perfil, rnd: Rnd, opts: { color?: string; opacidad?: number; densidadFondo?: number; espaciado?: number } = {}): { defs: string; body: string } {
  const lid = `${id}-liq`;
  const top = p.nivel, bottom = p.pts[p.caliz][1] + 2;
  const rMax = Math.max(...p.pts.slice(0, p.caliz + 1).map(([r]) => r));
  const defs = `<clipPath id="${lid}"><path d="${interior(p)}"/></clipPath>`
    + `<clipPath id="${lid}-n"><rect x="0" y="${top}" width="${W}" height="${bottom - top}"/></clipPath>`
    + `<filter id="${lid}-aguada" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14"/><feGaussianBlur stdDeviation="3.2"/></filter>`;
  const caja = { x: p.cx - rMax, y: top, w: rMax * 2, h: bottom - top };
  let body = `<g clip-path="url(#${lid})"><g clip-path="url(#${lid}-n)">`;
  body += `<rect data-aparece x="${caja.x}" y="${caja.y}" width="${caja.w}" height="${caja.h}" fill="${opts.color ?? 'var(--ambar-luz)'}" opacity="${opts.opacidad ?? 0.22}" filter="url(#${lid}-aguada)"/>`;
  body += `<path data-trama class="gr-trama gr-trama--liquido" d="${hatchLines(caja, 0, opts.espaciado ?? 4.4, rnd, 0.6)}"/>`;
  if (opts.densidadFondo) {
    // fondo más oscuro (café): trama cruzada concentrada abajo
    const alto = (bottom - top) * opts.densidadFondo;
    body += `<path data-trama class="gr-trama" d="${hatchLines({ x: caja.x, y: bottom - alto, w: caja.w, h: alto }, 62, 2.4, rnd)}"/>`;
    body += `<path data-trama class="gr-trama gr-trama--fina" d="${hatchLines({ x: caja.x, y: bottom - alto * 0.6, w: caja.w, h: alto * 0.6 }, -48, 2.6, rnd)}"/>`;
  }
  body += `</g></g>`;
  body += elipse(p.cx, top, radioEn(p, top) - 3, rnd, 'gr-linea gr-linea--fina', 'gr-fina');
  return { defs, body };
}

/** Cubo de hielo: contorno redondeado irregular con dos o tres reflejos. */
function hielo(cx: number, cy: number, s: number, rot: number, rnd: Rnd): string {
  const pts: Pt[] = [[-s, -s * 0.9], [s * 0.9, -s], [s, s * 0.85], [-s * 0.85, s]];
  const a = (rot * Math.PI) / 180;
  const tr = ([x, y]: Pt): Pt => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  const contorno = smooth(jitter(pts.map(tr), rnd, s * 0.12), true);
  const arista = smooth(jitter([tr([-s * 0.55, -s * 0.5]), tr([s * 0.5, -s * 0.55]), tr([s * 0.55, s * 0.45])], rnd, 0.6));
  let brillo = '';
  for (let i = 0; i < 3; i++) { const p0 = tr([-s * 0.7 + i * 2.4, s * 0.2 - i]); const p1 = tr([-s * 0.7 + i * 2.4 + s * 0.35, s * 0.62 - i]); brillo += `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}`; }
  return `<path data-trazo class="gr-linea gr-linea--fina" d="${contorno}"/><path data-trazo class="gr-fina" d="${arista}"/><path data-trama class="gr-trama" d="${brillo}"/>`;
}

/** Burbujas de soda: circulitos de pluma. */
function burbujas(cx: number, top: number, bottom: number, r: number, n: number, rnd: Rnd): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const y = top + 6 + rnd() * (bottom - top - 10);
    const x = cx + (rnd() - 0.5) * r * 1.6;
    const rr = 0.8 + rnd() * 1.4;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
  }
  return `<path data-aparece class="gr-fina" d="${d}"/>`;
}

/** Twist de cáscara de naranja: cinta en espiral con poros punteados y aguada. */
function twist(id: string, x: number, y: number, escala: number, rnd: Rnd): { defs: string; body: string } {
  const eje: Pt[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = t * Math.PI * 2.3;
    eje.push([x + Math.sin(a) * 8 * escala + t * 14 * escala, y - t * 52 * escala + Math.cos(a) * 3 * escala]);
  }
  const off = (o: number): Pt[] => eje.map((p, i) => {
    const q = eje[Math.min(i + 1, eje.length - 1)], r = eje[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], len = Math.hypot(dx, dy) || 1;
    const w = o * Math.sin(Math.PI * (0.15 + 0.7 * (i / (eje.length - 1))));
    return [p[0] - (dy / len) * w, p[1] + (dx / len) * w];
  });
  const a = off(2.7 * escala), b = off(-2.7 * escala);
  const forma = smooth([...a, ...b.reverse()], true);
  const cid = `${id}-twist`;
  const defs = `<clipPath id="${cid}"><path d="${forma}"/></clipPath>`
    + `<filter id="${cid}-a" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/><feGaussianBlur stdDeviation="1.2"/></filter>`;
  let poros = '';
  eje.forEach((p, i) => { if (i % 3 === 0) poros += stipple(p[0], p[1], 2 * escala, 2, rnd, 0.45); });
  const body = `<path data-aparece d="${forma}" fill="#d9822b" opacity=".45" filter="url(#${cid}-a)"/>`
    + `<g data-trama clip-path="url(#${cid})"><path class="gr-trama" d="${hatchLines({ x: x - 14 * escala, y: y - 52 * escala, w: 46 * escala, h: 58 * escala }, 70, 2.1, rnd)}"/></g>`
    + `<path data-trama class="gr-punteado" d="${poros}"/>`
    + `<path data-trazo class="gr-linea" d="${smooth(jitter(a, rnd, 0.2))}"/>`
    + `<path data-trazo class="gr-linea gr-linea--fina" d="${smooth(jitter(off(-2.7 * escala), rnd, 0.2))}"/>`;
  return { defs, body };
}

function envolver(id: string, label: string, defs: string, body: string): string {
  return `<svg class="cristal-svg" data-cristal="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
}

/** Vidrio con pie (copa): silueta, sombreado, líquido, pie y sombra. */
function copa(id: string, p: Perfil, rnd: Rnd, extra: (liq: { top: number; bottom: number; rMax: number }) => { defs: string; body: string }): { defs: string; body: string } {
  const clip = `${id}-vidrio`;
  const contorno = silueta(p, rnd);
  const rMax = Math.max(...p.pts.map(([r]) => r));
  const top = p.pts[0][1], bottom = p.pts[p.pts.length - 1][1];
  let defs = `<clipPath id="${clip}"><path d="${contorno}"/></clipPath>`;
  let body = '';
  const s = sombraSuelo(id, p.cx, p.pts[p.pts.length - 1][0] * 1.05, rnd);
  defs += s.defs; body += s.body;
  const l = liquido(id, p, rnd);
  defs += l.defs; body += l.body;
  const e = extra({ top: p.nivel, bottom: p.pts[p.caliz][1], rMax });
  defs += e.defs; body += e.body;
  const sh = sombreadoVidrio(id, p, clip, rnd, top, bottom, rMax);
  defs += sh.defs; body += sh.body;
  body += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  body += elipse(p.cx, top, p.pts[0][0], rnd);
  // brillo vertical (reserva de papel) en el lado iluminado
  body += `<path data-trazo class="gr-fina" d="${smooth(jitter([[p.cx - rMax * 0.62, top + 26], [p.cx - rMax * 0.7, (top + p.nivel) / 2 + 30], [p.cx - rMax * 0.6, p.pts[p.caliz][1] - 34]], rnd, 0.3))}"/>`;
  return { defs, body };
}

// ── Las cuatro piezas ─────────────────────────────────────────────

/** Brisa — copa de vino blanco: hielo, soda y twist de naranja. */
export function cristalBrisa(label = 'Copa de vino blanco con hielo, soda y twist de naranja'): string {
  const rnd = mulberry32(1601);
  const p: Perfil = { cx: 150, caliz: 6, nivel: 108, pts: [[44, 46], [52, 84], [56, 120], [52, 152], [40, 178], [18, 194], [5, 201], [3.2, 230], [3.2, 300], [7, 312], [28, 320], [50, 326], [50, 328]] };
  const c = copa('brisa', p, rnd, ({ top, bottom }) => {
    const t = twist('brisa', 184, 74, 0.95, rnd);
    return { defs: t.defs, body: hielo(140, 128, 13, 12, rnd) + hielo(164, 142, 12, -18, rnd) + hielo(134, 156, 11, 30, rnd) + burbujas(150, top, bottom, 40, 22, rnd) + t.body };
  });
  const body = c.body
    + llamada([200, 44], [248, 30], ['twist de naranja'])
    + llamada([196, 128], [246, 140], ['hielo y soda'])
    + llamada([153, 262], [210, 262], ['copa de vino blanco']);
  return envolver('brisa', label, c.defs, body);
}

/** Claro — copa balón: cáliz amplio, mucho hielo y soda. */
export function cristalClaro(label = 'Copa balón con hielo, soda y twist de naranja'): string {
  const rnd = mulberry32(1602);
  const p: Perfil = { cx: 150, caliz: 6, nivel: 84, pts: [[50, 50], [66, 78], [76, 112], [76, 146], [62, 182], [32, 204], [6, 212], [3.4, 240], [3.4, 302], [8, 313], [30, 321], [54, 326], [54, 328]] };
  const c = copa('claro', p, rnd, ({ top, bottom }) => {
    const t = twist('claro', 186, 62, 0.9, rnd);
    return { defs: t.defs, body: hielo(126, 104, 14, 10, rnd) + hielo(160, 100, 15, -14, rnd) + hielo(184, 128, 13, 22, rnd) + hielo(140, 140, 14, -30, rnd) + hielo(118, 162, 12, 18, rnd) + burbujas(150, top, bottom, 58, 30, rnd) + t.body };
  });
  const body = c.body
    + llamada([204, 34], [252, 22], ['twist de naranja'])
    + llamada([216, 150], [262, 168], ['naranja, limón', 'y soda'])
    + llamada([153, 272], [210, 272], ['copa balón']);
  return envolver('claro', label, c.defs, body);
}

/** Dosel — vaso rocks: un gran cubo de hielo, cold brew que baja y se oscurece, twist. */
export function cristalDosel(label = 'Vaso rocks con hidromiel, cold brew colombiano, un cubo de hielo y twist de naranja'): string {
  const rnd = mulberry32(1603);
  const p: Perfil = { cx: 150, caliz: 3, nivel: 186, pts: [[70, 152], [69, 230], [67, 298], [66, 304], [64, 316], [60, 326]] };
  const clip = 'dosel-vidrio';
  const contorno = silueta(p, rnd, 0.3);
  let defs = `<clipPath id="${clip}"><path d="${contorno}"/></clipPath>`;
  let body = '';
  const s = sombraSuelo('dosel', p.cx, 66, rnd, 22); defs += s.defs; body += s.body;
  const l = liquido('dosel', p, rnd, { opacidad: 0.42, densidadFondo: 0.55, color: 'var(--ambar)' }); defs += l.defs; body += l.body;
  body += hielo(144, 186, 28, 8, rnd);
  const t = twist('dosel', 196, 168, 1, rnd); defs += t.defs;
  const sh = sombreadoVidrio('dosel', p, clip, rnd, 152, 326, 70); defs += sh.defs; body += sh.body;
  // fondo grueso del vaso
  body += `<path data-trazo class="gr-linea" d="${smooth(jitter([[p.cx - 64, 300], [p.cx, 306], [p.cx + 64, 300]], rnd, 0.3))}"/>`;
  body += `<g data-trama clip-path="url(#${clip})"><path class="gr-trama gr-trama--fina" d="${hatchLines({ x: 84, y: 302, w: 132, h: 24 }, -20, 2.4, rnd)}"/></g>`;
  body += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  body += elipse(p.cx, 152, 70, rnd);
  body += t.body;
  body += llamada([222, 128], [262, 104], ['twist de', 'naranja'])
    + llamada([196, 270], [256, 256], ['cold brew', 'colombiano'])
    + llamada([110, 196], [40, 214], ['hielo'], 'end')
    + llamada([212, 314], [258, 322], ['vaso rocks']);
  return envolver('dosel', label, defs, `<g transform="translate(24 0)">${body}</g>`);
}

/** Fogón — taza de cerámica: cuerpo opaco punteado, infusión caliente y vapor. */
export function cristalFogon(label = 'Taza de cerámica con infusión caliente de maracuyá y jengibre e hidromiel'): string {
  const rnd = mulberry32(1604);
  const cx = 150;
  // cuenco ancho y bajo, sin asa, como el de la foto
  const BOCA = 214, R = 86;
  const perfil: [number, number][] = [[R, BOCA], [R + 2, 228], [R, 250], [78, 276], [64, 300], [54, 314], [52, 322], [50, 328]];
  const p: Perfil = { cx, caliz: 7, nivel: BOCA + 12, pts: perfil };
  const contorno = silueta(p, rnd, 0.4);
  const clip = 'fogon-taza';
  let defs = `<clipPath id="${clip}"><path d="${contorno}"/></clipPath>`
    + `<filter id="fogon-aguada" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10"/><feGaussianBlur stdDeviation="2.4"/></filter>`;
  let body = '';
  const s = sombraSuelo('fogon', cx, 62, rnd, 24); defs += s.defs; body += s.body;
  // cerámica: trama que sigue la panza de la taza y punteado hacia el filo en sombra
  let puntos = '';
  for (let i = 0; i < 360; i++) {
    const y = BOCA + 6 + rnd() * (328 - BOCA - 8);
    const u = 0.45 + Math.pow(rnd(), 0.6) * 0.53;
    puntos += `M${f(cx + radioEn(p, y) * u)} ${f(y)}h.5`;
  }
  body += `<g data-trama clip-path="url(#${clip})"><path class="gr-trama" d="${tramaDeForma(p, 0.4, 0.98, 13, BOCA + 2, 328, rnd, 1.8)}"/>`
    + `<path class="gr-punteado" d="${puntos}"/>`
    + `<path class="gr-trama gr-trama--fina" d="${tramaDeForma(p, -0.98, -0.88, 3, BOCA + 8, 322, rnd, 1)}"/></g>`;
  // pie de la taza
  body += `<path data-trazo class="gr-fina" d="${smooth(jitter([[cx - 54, 314], [cx, 318], [cx + 54, 314]], rnd, 0.3))}"/>`;
  body += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  // boca y superficie de la infusión: aguada tenue y trama, nunca un óvalo plano
  const rs = R - 9, ys = BOCA + 12;
  defs += `<clipPath id="fogon-sup"><ellipse cx="${cx}" cy="${ys}" rx="${rs}" ry="${f(rs * 0.15)}"/></clipPath>`;
  body += `<g clip-path="url(#fogon-sup)"><rect data-aparece x="${cx - rs - 4}" y="${ys - 16}" width="${rs * 2 + 8}" height="32" fill="var(--ambar-luz)" opacity=".3" filter="url(#fogon-aguada)"/>`
    + `<path data-trama class="gr-trama gr-trama--liquido" d="${hatchLines({ x: cx - rs, y: ys - 14, w: rs * 2, h: 28 }, 0, 2.8, rnd)}"/>`
    + `<path data-trama class="gr-trama gr-trama--fina" d="${hatchLines({ x: cx + rs * 0.2, y: ys - 14, w: rs, h: 28 }, 70, 2.4, rnd)}"/></g>`;
  body += elipse(cx, BOCA, R, rnd);
  body += elipse(cx, ys, rs, rnd, 'gr-fina', 'gr-fina');
  // vapor: tres volutas finas
  for (const [x, a, h] of [[126, 1, 96], [152, -1, 116], [178, 1, 88]] as const) {
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([x + Math.sin(t * Math.PI * 2.2) * 7 * a * (0.4 + t), ys - 22 - t * h]); }
    body += `<path data-trazo class="gr-vapor" d="${smooth(jitter(pts, rnd, 0.5))}"/>`;
  }
  body += llamada([188, 112], [244, 92], ['vapor'])
    + llamada([214, ys + 2], [262, ys - 8], ['maracuyá', 'y jengibre'])
    + llamada([212, 292], [256, 300], ['taza de', 'cerámica']);
  return envolver('fogon', label, defs, `<g transform="translate(24 0)">${body}</g>`);
}

export const cristales: Record<string, () => string> = { brisa: cristalBrisa, claro: cristalClaro, dosel: cristalDosel, fogon: cristalFogon };
