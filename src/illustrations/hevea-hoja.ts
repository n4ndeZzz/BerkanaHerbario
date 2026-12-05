// Lámina: hoja trifoliolada de Hevea brasiliensis con nectarios extraflorales
// en el ápice del pecíolo (unión con los peciólulos). Grabado en línea + trama.
import { leafletShape, hatchLines, smooth, jitter, quad, stipple, mulberry32, f, type Pt } from './engrave';

interface Opts { idPrefix?: string; callout?: boolean; label?: string }

export function heveaLeafSVG({ idPrefix = 'hh', callout = true, label = 'Hoja trifoliolada de Hevea brasiliensis con nectarios extraflorales' }: Opts = {}): string {
  const rnd = mulberry32(1876);
  const J: Pt = [300, 440];          // ápice del pecíolo
  const leaflets = [
    { a: -41, L: 292, W: 116, asim: -0.1 },
    { a: 39, L: 300, W: 120, asim: 0.1 },
    { a: -2, L: 330, W: 130, asim: 0 },
  ];

  let defs = '';
  let body = '';

  // Aguada muy tenue (iluminación opcional del grabado)
  defs += `<filter id="${idPrefix}-aguada" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26"/><feGaussianBlur stdDeviation="6"/></filter>`;
  defs += `<linearGradient id="${idPrefix}-borde" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff"/></linearGradient>`;

  // ── Pecíolo: doble línea con trama lateral ─────────────────────
  const pet = quad([316, 880], [282, 650], J, 18);
  const off = (pts: Pt[], o: number): Pt[] => pts.map((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], len = Math.hypot(dx, dy) || 1;
    const w = o * (1 - (i / pts.length) * 0.35); // se adelgaza hacia el ápice
    return [p[0] - (dy / len) * w, p[1] + (dx / len) * w];
  });
  body += `<path data-trazo class="g-linea" d="${smooth(jitter(off(pet, 2.6), rnd, 0.3))}"/>`;
  body += `<path data-trazo class="g-linea" d="${smooth(jitter(off(pet, -2.6), rnd, 0.3))}"/>`;
  let ticks = '';
  pet.forEach((p, i) => { if (i % 1 === 0 && i < pet.length - 1) ticks += `M${f(p[0] + 0.4)} ${f(p[1] - 1)}l2.4 1.6`; });
  body += `<path data-trama class="g-trama" d="${ticks}"/>`;
  // Pulvínulo basal
  body += `<path data-trazo class="g-linea" d="M306 884c4-12 16-12 21 0c-6 6-15 6-21 0Z"/>`;

  // ── Folíolos ───────────────────────────────────────────────────
  leaflets.forEach((lf, k) => {
    const shape = leafletShape(lf.L, lf.W, { asim: lf.asim, acumen: 0.13 });
    const clip = `${idPrefix}-c${k}`;
    const fade = `${idPrefix}-m${k}`;
    defs += `<clipPath id="${clip}"><path d="${shape.outline}"/></clipPath>`;
    // máscara: la trama cruzada se concentra hacia el margen sombreado
    defs += `<mask id="${fade}" maskContentUnits="userSpaceOnUse"><rect x="0" y="${-lf.L}" width="${lf.W}" height="${lf.L}" fill="url(#${idPrefix}-borde)"/></mask>`;

    const P = 17; // peciólulo
    let g = `<g transform="translate(${J[0]} ${J[1]}) rotate(${lf.a})">`;
    g += `<path data-trazo class="g-linea" d="M-1.6 0C-1.4 -6 -1.2 -12 -1.1 -${P}M1.6 0C1.4 -6 1.2 -12 1.1 -${P}"/>`;
    g += `<g transform="translate(0 -${P})">`;
    // aguada: data-aparece respeta su opacidad propia (antes se fundía hasta 1 y quedaba opaca)
    g += `<path data-aparece d="${shape.outline}" fill="var(--hoja-nueva)" opacity=".3" filter="url(#${idPrefix}-aguada)"/>`;
    // trama: sombra en la mitad derecha (clips anidados: folíolo ∩ mitad) + trama cruzada hacia el margen
    defs += `<clipPath id="${clip}-mitad"><rect x="0" y="${-lf.L - 10}" width="${lf.W}" height="${lf.L + 20}"/></clipPath>`;
    g += `<g clip-path="url(#${clip})" data-trama><g clip-path="url(#${clip}-mitad)">`;
    g += `<path class="g-trama" d="${hatchLines({ x: 0, y: -lf.L, w: lf.W, h: lf.L }, -58, 3.1, rnd)}"/>`;
    g += `<path class="g-trama g-trama--fina" mask="url(#${fade})" d="${hatchLines({ x: 0, y: -lf.L, w: lf.W, h: lf.L }, 34, 3.6, rnd)}"/>`;
    g += `</g></g>`;
    // contorno
    g += `<path data-trazo class="g-contorno" d="${shape.outline}"/>`;
    // nervio medio (engrosado en la base)
    const mid: Pt[] = shape.right.map((p, i) => [(p[0] + shape.left[i][0]) / 2, p[1]]);
    g += `<path data-trazo class="g-nervio" d="${smooth(jitter(mid.slice(0, -2), rnd, 0.25))}"/>`;
    // nervaduras secundarias: casi paralelas, unidas cerca del margen (broquidódromas)
    let veins = '';
    for (let t = 0.07; t < 0.9; t += 0.055 + rnd() * 0.01) {
      const i = Math.round(t * (mid.length - 1));
      const m = mid[i];
      const ti = Math.min(mid.length - 1, i + 3);
      for (const side of [1, -1] as const) {
        const edge = (side === 1 ? shape.right : shape.left)[ti];
        const end: Pt = [m[0] + (edge[0] - m[0]) * 0.9, edge[1] + 2];
        const ctrl: Pt = [m[0] + (end[0] - m[0]) * 0.45, m[1] - (m[1] - end[1]) * 0.15];
        veins += smooth(jitter(quad(m, ctrl, end, 5), rnd, 0.25));
      }
    }
    g += `<path data-trazo class="g-vena" d="${veins}"/>`;
    g += `</g></g>`;
    body += g;
  });

  // ── Nectarios extraflorales: 3 glándulas en el ápice del pecíolo ─
  const glands: Pt[] = [[J[0] - 5.5, J[1] + 2], [J[0] + 0.5, J[1] + 4.5], [J[0] + 6.5, J[1] + 1.5]];
  let gl = '';
  glands.forEach(([x, y]) => {
    gl += `<ellipse data-trazo class="g-linea" cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="2.6"/>`;
  });
  body += gl;
  body += `<path data-trama class="g-punteado" d="${glands.map(([x, y]) => stipple(x, y, 2.6, 16, rnd, 0.5)).join('')}"/>`;
  // gota de néctar (ámbar)
  body += `<g data-aparece><path d="M${J[0] + 0.5} ${J[1] + 9}c2.4 3.2 3.4 5.2 3.4 6.8a3.4 3.4 0 0 1-6.8 0c0-1.6 1-3.6 3.4-6.8Z" fill="var(--ambar)" stroke="var(--tinta)" stroke-width=".7"/><circle cx="${J[0] - 0.6}" cy="${J[1] + 15}" r=".9" fill="var(--latex)"/></g>`;

  if (callout) {
    body += `<g data-aparece class="g-llamada">
      <circle cx="${J[0] + 0.5}" cy="${J[1] + 5}" r="19" fill="none" stroke="var(--lacre)" stroke-width="1.1" stroke-dasharray="3 3"/>
      <path d="M${J[0] + 19} ${J[1] + 10} C ${J[0] + 60} ${J[1] + 30}, ${J[0] + 90} ${J[1] + 34}, ${J[0] + 128} ${J[1] + 34}" fill="none" stroke="var(--tinta)" stroke-width=".8"/>
      <text x="${J[0] + 132}" y="${J[1] + 41}" class="g-texto"><tspan>nectarios</tspan><tspan x="${J[0] + 132}" dy="25">extraflorales</tspan></text>
    </g>`;
  }

  return `<svg class="lamina-svg" viewBox="0 0 600 900" role="img" aria-label="${label}">
  <defs>${defs}</defs>
  <style>
    .g-linea,.g-contorno,.g-nervio,.g-vena{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-linejoin:round}
    .g-contorno{stroke-width:2.3}.g-linea{stroke-width:1.6}.g-nervio{stroke-width:2}.g-vena{stroke-width:.95;opacity:.9}
    .g-trama{fill:none;stroke:var(--tinta);stroke-width:.7;opacity:.6}.g-trama--fina{opacity:.45}
    .g-punteado{fill:none;stroke:var(--tinta);stroke-width:.9;stroke-linecap:round}
    .g-texto{font-family:'Aileron',sans-serif;font-style:italic;font-size:23px;fill:var(--tinta)}
  </style>
  ${body}
</svg>`;
}
