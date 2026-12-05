// Láminas de los especímenes del capítulo VII (uchuva, fresa, cereza, canela) y minimapas de procedencia.
// Grabado en tinta con trama; aguadas tenues como «iluminación» de herbario.
import { leafletShape, smooth, jitter, quad, stipple, hatchLines, mulberry32, f, type Pt, type Rnd } from './engrave';
import { filtroAguada } from './grabado';
import mundo from '../assets/mapa-mundo.json';

const estilo = `<style>
  .e-l{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.1}
  .e-c{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.55}
  .e-v{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-width:.6;opacity:.85}
  .e-t{fill:none;stroke:var(--tinta);stroke-width:.55;opacity:.55}
  .e-p{fill:none;stroke:var(--tinta);stroke-width:.9;stroke-linecap:round}
  .e-verde{fill:color-mix(in srgb,var(--hoja-nueva) 32%,transparent);stroke:none}
  .e-oro{fill:color-mix(in srgb,var(--ambar-luz) 70%,transparent);stroke:none}
  .e-rojo{fill:color-mix(in srgb,var(--lacre) 62%,transparent);stroke:none}
  .e-canela{fill:color-mix(in srgb,var(--ambar-profundo) 42%,transparent);stroke:none}
  .e-papel{fill:color-mix(in srgb,var(--ambar-luz) 26%,transparent);stroke:none}
  .e-blanco{fill:none;stroke:var(--tinta);stroke-width:.9}
</style>`;

const AGUADAS: Record<string, [string, number]> = {
  verde: ['var(--hoja-nueva)', 0.3], oro: ['var(--ambar-luz)', 0.38], rojo: ['var(--lacre)', 0.3], canela: ['var(--ambar-profundo)', 0.28], papel: ['var(--ambar-luz)', 0.22],
};
let nLamina = 0;
/** Envuelve la lámina; los rellenos de color pasan a ser aguadas tenues de borde difuso (nunca planos). */
const lamina = (body: string, label: string, defs = ''): string => {
  const id = `esp-ag${nLamina++}`;
  const cuerpo = body.replace(/<(path|circle|rect|ellipse) data-trama class="e-(verde|oro|rojo|canela|papel)"/g, (_m, tag: string, k: string) => {
    const [color, op] = AGUADAS[k];
    return `<${tag} data-aparece fill="${color}" opacity="${op}" filter="url(#${id})"`;
  });
  return `<svg class="lamina-svg especimen-svg" viewBox="0 0 400 460" role="img" aria-label="${label}"><defs>${defs}${filtroAguada(id, 12, 3.2)}</defs>${estilo}${cuerpo}</svg>`;
};

/** Hoja con margen aserrado (contorno de segmentos rectos, como un grabado). */
function hojaAserrada(L: number, W: number, dientes: number, rnd: Rnd, opts: { asim?: number; acumen?: number; base?: number } = {}): { outline: string; mid: Pt[]; right: Pt[]; left: Pt[] } {
  const s = leafletShape(L, W, opts);
  const serra = (pts: Pt[], side: 1 | -1): Pt[] => {
    const out: Pt[] = [];
    const step = Math.max(1, Math.floor(pts.length / dientes));
    pts.forEach((p, i) => {
      if (i === 0 || i === pts.length - 1) { out.push(p); return; }
      if (i % step === 0) out.push([p[0] + side * (2.4 + rnd() * 1.2), p[1] - 1.5]);
      else out.push([p[0] + (rnd() - 0.5) * 0.4, p[1]]);
    });
    return out;
  };
  const r = serra(s.right, 1), l = serra(s.left, -1);
  const pts = [...r, ...l.slice(1, -1).reverse()];
  const outline = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
  const mid: Pt[] = s.right.map((p, i) => [(p[0] + s.left[i][0]) / 2, p[1]]);
  return { outline, mid, right: s.right, left: s.left };
}

/** Hoja completa (contorno, nervios, trama y aguada) en un grupo transformado. */
function hoja(x: number, y: number, rot: number, L: number, W: number, rnd: Rnd, id: string, opts: { dientes?: number; triple?: boolean; base?: number } = {}): { svg: string; defs: string } {
  const h = opts.dientes ? hojaAserrada(L, W, opts.dientes, rnd, { base: opts.base }) : (() => {
    const s = leafletShape(L, W, { base: opts.base, acumen: 0.16 });
    return { outline: s.outline, mid: s.right.map((p, i) => [(p[0] + s.left[i][0]) / 2, p[1]] as Pt), right: s.right, left: s.left };
  })();
  const defs = `<clipPath id="${id}"><path d="${h.outline}"/></clipPath>`;
  let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  g += `<path data-trama class="e-verde" d="${h.outline}"/>`;
  g += `<g clip-path="url(#${id})" data-trama><path class="e-t" d="${hatchLines({ x: 0, y: -L, w: W, h: L }, -55, 3.2, rnd)}"/></g>`;
  g += `<path data-trazo class="e-c" d="${h.outline}"/>`;
  g += `<path data-trazo class="e-v" d="${smooth(h.mid.slice(0, -3))}" style="stroke-width:1.3"/>`;
  let v = '';
  if (opts.triple) {
    // canelo: dos nervios laterales que nacen de la base y suben casi hasta el ápice
    for (const side of [1, -1] as const) {
      const pts: Pt[] = h.mid.slice(1, -4).map((m, i, arr) => {
        const t = i / arr.length;
        const e = (side === 1 ? h.right : h.left)[i + 1];
        return [m[0] + (e[0] - m[0]) * (0.62 - 0.25 * t * t), m[1]];
      });
      v += smooth(pts);
    }
    g += `<path data-trazo class="e-v" d="${v}" style="stroke-width:1.1"/>`;
    v = '';
    for (let t = 0.15; t < 0.85; t += 0.09) {
      const i = Math.round(t * (h.mid.length - 1));
      for (const side of [1, -1] as const) {
        const m = h.mid[i], e = (side === 1 ? h.right : h.left)[i];
        v += `M${f(m[0])} ${f(m[1])}Q${f(m[0] + (e[0] - m[0]) * 0.3)} ${f(m[1] - 4)} ${f(m[0] + (e[0] - m[0]) * 0.6)} ${f(m[1] - 2)}`;
      }
    }
  } else {
    for (let t = 0.08; t < 0.88; t += 0.075) {
      const i = Math.round(t * (h.mid.length - 1));
      const j = Math.min(h.mid.length - 1, i + 3);
      for (const side of [1, -1] as const) {
        const m = h.mid[i], e = (side === 1 ? h.right : h.left)[j];
        v += smooth(quad(m, [m[0] + (e[0] - m[0]) * 0.45, m[1] - 3], [m[0] + (e[0] - m[0]) * 0.88, e[1] + 1], 4));
      }
    }
  }
  g += `<path data-trazo class="e-v" d="${v}"/>`;
  g += `</g>`;
  return { svg: g, defs };
}

const flor5 = (cx: number, cy: number, r: number, rot: number, rnd: Rnd): string => {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = ((rot + i * 72) * Math.PI) / 180;
    const px = cx + Math.sin(a) * r * 0.62, py = cy - Math.cos(a) * r * 0.62;
    s += `<ellipse data-trazo class="e-blanco" cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.42)}" ry="${f(r * 0.5)}" transform="rotate(${f(rot + i * 72)} ${f(px)} ${f(py)})"/>`;
  }
  s += `<circle data-aparece cx="${cx}" cy="${cy}" r="${f(r * 0.32)}" fill="var(--ambar-luz)" opacity=".7" stroke="var(--tinta)" stroke-width=".8"/>`;
  s += `<path data-trama class="e-p" d="${stipple(cx, cy, r * 0.28, 14, rnd, 0.4)}"/>`;
  s += `<path data-trama class="e-p" d="${stipple(cx, cy, r * 0.26, 18, rnd, 0.5)}"/>`;
  return s;
};

/** Uchuva: rama con hojas, un cáliz cerrado y uno abierto con la baya. */
export function laminaUchuva(label: string): string {
  const rnd = mulberry32(101);
  let b = '', defs = '';
  b += `<path data-trazo class="e-c" d="${smooth(jitter(quad([70, 450], [130, 250], [300, 70], 14), rnd, 0.8))}"/>`;
  b += `<path data-trazo class="e-l" d="${smooth(jitter(quad([150, 236], [210, 200], [262, 148], 8), rnd, 0.6))}M118 320C98 300 104 286 128 280"/>`;
  [[150, 240, -70, 150, 96], [228, 132, 50, 130, 86], [96, 390, -120, 120, 80]].forEach(([x, y, r, L, W], i) => {
    const h = hoja(x, y, r, L, W, rnd, `uch-h${i}`, { base: 0.55 });
    b += h.svg; defs += h.defs;
  });
  // cáliz cerrado (farolito) colgando
  const fx = 262, fy = 160;
  const farol: Pt[] = [[fx, fy], [fx - 30, fy + 34], [fx - 34, fy + 78], [fx - 16, fy + 112], [fx, fy + 124], [fx + 16, fy + 112], [fx + 34, fy + 78], [fx + 30, fy + 34]];
  defs += `<clipPath id="uch-farol"><path d="${smooth(farol, true)}"/></clipPath>`;
  b += `<path data-trama class="e-papel" d="${smooth(farol, true)}"/>`;
  b += `<g clip-path="url(#uch-farol)" data-trama><path class="e-t" d="${hatchLines({ x: fx, y: fy, w: 40, h: 130 }, 70, 3, rnd)}"/></g>`;
  b += `<path data-trazo class="e-c" d="${smooth(farol, true)}"/>`;
  b += `<path data-trazo class="e-v" d="M${fx} ${fy}C${fx - 18} ${fy + 40} ${fx - 16} ${fy + 90} ${fx} ${fy + 124}M${fx} ${fy}C${fx + 18} ${fy + 40} ${fx + 16} ${fy + 90} ${fx} ${fy + 124}M${fx} ${fy}C${fx - 34} ${fy + 50} ${fx - 26} ${fy + 96} ${fx - 8} ${fy + 118}M${fx} ${fy}C${fx + 34} ${fy + 50} ${fx + 26} ${fy + 96} ${fx + 8} ${fy + 118}"/>`;
  let red = '';
  for (let k = 0; k < 7; k++) red += `M${f(fx - 26 + rnd() * 6)} ${f(fy + 30 + k * 12)}Q${fx} ${f(fy + 36 + k * 12)} ${f(fx + 24 - rnd() * 6)} ${f(fy + 28 + k * 12)}`;
  b += `<path data-trama class="e-t" d="${red}" clip-path="url(#uch-farol)"/>`;
  // cáliz abierto con la baya
  const ox = 140, oy = 300;
  for (let i = 0; i < 5; i++) {
    const a = -150 + i * 30;
    const r = (a * Math.PI) / 180;
    const tip: Pt = [ox + Math.cos(r) * 78, oy + 40 + Math.sin(r) * -60];
    const s1: Pt = [ox - 14 + i * 7, oy + 42];
    b += `<path data-trazo class="e-l" d="M${f(s1[0])} ${f(s1[1])}Q${f((s1[0] + tip[0]) / 2 + 10)} ${f((s1[1] + tip[1]) / 2 + 12)} ${f(tip[0])} ${f(tip[1])}Q${f((s1[0] + tip[0]) / 2 - 6)} ${f((s1[1] + tip[1]) / 2 - 8)} ${f(s1[0] + 4)} ${f(s1[1])}"/>`;
  }
  b += `<circle data-trama class="e-oro" cx="${ox}" cy="${oy + 26}" r="26"/><circle data-trazo class="e-l" cx="${ox}" cy="${oy + 26}" r="26"/>`;
  b += `<g data-trama><clipPath id="uch-baya"><circle cx="${ox}" cy="${oy + 26}" r="26"/></clipPath><path class="e-t" clip-path="url(#uch-baya)" d="${hatchLines({ x: ox, y: oy, w: 30, h: 54 }, 64, 2.2, rnd)}"/></g>`;
  b += `<path data-aparece d="M${ox - 12} ${oy + 14}a14 14 0 0 1 10-6" stroke="var(--tinta)" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
  b += `<path data-trama class="e-p" d="${stipple(ox + 8, oy + 34, 14, 40, rnd, 0.5)}"/>`;
  return lamina(b, label, defs);
}

/** Fresa: hoja trifoliolada aserrada, una flor y el fruto con sus aquenios. */
export function laminaFresa(label: string): string {
  const rnd = mulberry32(102);
  let b = '', defs = '';
  // pecíolo y hoja trifoliolada
  b += `<path data-trazo class="e-c" d="${smooth(jitter(quad([120, 450], [96, 330], [126, 210], 12), rnd, 0.6))}"/>`;
  [[-40, 120, 74], [0, 132, 80], [40, 120, 74]].forEach(([a, L, W], i) => {
    const h = hoja(126, 210, a, L, W, rnd, `fre-h${i}`, { dientes: 13, base: 0.7 });
    b += h.svg; defs += h.defs;
  });
  // estolón
  b += `<path data-trazo class="e-l" d="M120 448C190 430 260 456 380 430"/>`;
  b += `<path data-trazo class="e-l" d="M300 446c-4-10-2-18 6-22M300 446c6-8 14-10 20-6"/>`;
  // flor
  b += `<path data-trazo class="e-l" d="M330 230C326 190 318 160 320 120"/>`;
  b += flor5(320, 104, 30, 10, rnd);
  // fruto
  const fx = 252, fy = 300;
  const fruto: Pt[] = [[fx - 50, fy - 40], [fx - 54, fy + 4], [fx - 34, fy + 56], [fx, fy + 92], [fx + 34, fy + 56], [fx + 54, fy + 4], [fx + 50, fy - 40], [fx, fy - 54]];
  defs += `<clipPath id="fre-fruto"><path d="${smooth(fruto, true)}"/></clipPath>`;
  b += `<path data-trama class="e-rojo" d="${smooth(fruto, true)}"/>`;
  b += `<g clip-path="url(#fre-fruto)" data-trama><path class="e-t" d="${hatchLines({ x: fx + 8, y: fy - 60, w: 52, h: 160 }, 75, 3, rnd)}"/><path class="e-t" d="${hatchLines({ x: fx + 30, y: fy - 20, w: 30, h: 120 }, -15, 3.2, rnd)}"/></g>`;
  b += `<path data-trazo class="e-c" d="${smooth(fruto, true)}"/>`;
  let aq = '';
  for (let row = 0; row < 9; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = fx + col * 11 + (row % 2) * 5.5, y = fy - 32 + row * 13;
      const half = 50 * Math.sin(Math.PI * Math.min(1, (y - (fy - 60)) / 152)) ;
      if (Math.abs(x - fx) > half - 6) continue;
      aq += `M${f(x)} ${f(y)}q1.6 2.4 0 4.6q-1.6-2.2 0-4.6Z`;
    }
  }
  b += `<path data-trama d="${aq}" fill="none" stroke="var(--tinta)" stroke-width=".6"/>`;
  // sépalos en estrella y pedúnculo
  let sep = '';
  for (let i = 0; i < 9; i++) {
    const a = (-80 + i * 20) * (Math.PI / 180);
    sep += `M${fx} ${fy - 50}Q${f(fx + Math.sin(a) * 22)} ${f(fy - 58 - Math.cos(a) * 4)} ${f(fx + Math.sin(a) * 46)} ${f(fy - 46 + Math.abs(Math.sin(a)) * 12)}`;
  }
  b += `<path data-trazo class="e-l" d="${sep}"/>`;
  b += `<path data-trazo class="e-c" d="M${fx} ${fy - 52}C${fx + 4} ${fy - 90} ${fx + 30} ${fy - 120} ${fx + 64} ${fy - 128}"/>`;
  return lamina(b, label, defs);
}

/** Cereza: un par de cerezas con sus pedúnculos, una hoja aserrada y flores. */
export function laminaCereza(label: string): string {
  const rnd = mulberry32(103);
  let b = '', defs = '';
  const nudo: Pt = [214, 110];
  b += `<path data-trazo class="e-c" d="M${nudo[0]} ${nudo[1]}C200 70 176 46 140 30"/>`;
  const h = hoja(214, 110, 62, 190, 82, rnd, 'cer-h', { dientes: 22, base: 0.8 });
  b += h.svg; defs += h.defs;
  [[150, 330, 50], [262, 352, 54]].forEach(([cx, cy, r], i) => {
    b += `<path data-trazo class="e-l" d="M${nudo[0]} ${nudo[1]}C${f(nudo[0] + (cx - nudo[0]) * 0.3)} ${f(nudo[1] + 70)} ${f(cx + (i ? -10 : 10))} ${f(cy - r - 60)} ${cx} ${f(cy - r + 4)}"/>`;
    defs += `<clipPath id="cer-c${i}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
    b += `<circle data-trama class="e-rojo" cx="${cx}" cy="${cy}" r="${r}"/>`;
    b += `<g clip-path="url(#cer-c${i})" data-trama><path class="e-t" d="${hatchLines({ x: cx - r * 0.1, y: cy - r * 0.3, w: r * 1.2, h: r * 1.4 }, 60, 3, rnd)}"/><path class="e-t" d="${hatchLines({ x: cx + r * 0.45, y: cy - r * 0.1, w: r * 0.6, h: r * 1.2 }, -40, 3.2, rnd)}"/><path class="e-t" d="${hatchLines({ x: cx - r, y: cy + r * 0.55, w: r * 2, h: r * 0.5 }, 10, 3.4, rnd)}"/></g><path data-trama class="e-p" d="${stipple(cx + r * 0.3, cy + r * 0.3, r * 0.5, 30, rnd, 0.4)}"/>`;
    b += `<path data-trazo class="e-c" d="M${cx} ${f(cy - r + 4)}C${f(cx - r * 0.5)} ${f(cy - r - 4)} ${f(cx - r)} ${f(cy - r * 0.4)} ${f(cx - r)} ${cy}A${r} ${r} 0 1 0 ${f(cx + r)} ${cy}C${f(cx + r)} ${f(cy - r * 0.4)} ${f(cx + r * 0.5)} ${f(cy - r - 4)} ${cx} ${f(cy - r + 4)}"/>`;
    b += `<path data-aparece d="M${f(cx - r * 0.55)} ${f(cy - r * 0.2)}a${f(r * 0.6)} ${f(r * 0.6)} 0 0 1 ${f(r * 0.3)}-${f(r * 0.4)}" stroke="var(--tinta)" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
  });
  // ramillete de flores
  b += `<path data-trazo class="e-l" d="M140 30C110 44 84 66 70 100M110 46C96 40 80 38 60 42"/>`;
  b += flor5(70, 112, 24, 0, rnd) + flor5(48, 46, 20, 20, rnd);
  return lamina(b, label, defs);
}

/** Canela: hoja trinervada, trozo de corteza y rollos atados. */
export function laminaCanela(label: string): string {
  const rnd = mulberry32(104);
  let b = '', defs = '';
  b += `<path data-trazo class="e-c" d="M120 236C140 180 160 140 190 112"/>`;
  const h = hoja(190, 112, 38, 190, 96, rnd, 'can-h', { triple: true, base: 0.75 });
  b += h.svg; defs += h.defs;
  // trozo de corteza plana
  const corteza: Pt[] = [[30, 250], [120, 232], [150, 262], [134, 300], [44, 312], [22, 284]];
  defs += `<clipPath id="can-c"><path d="${smooth(corteza, true)}"/></clipPath>`;
  b += `<path data-trama class="e-canela" d="${smooth(corteza, true)}"/>`;
  b += `<g clip-path="url(#can-c)" data-trama><path class="e-t" d="${hatchLines({ x: 20, y: 228, w: 140, h: 90 }, -8, 5.5, rnd)}"/><path class="e-t" d="${hatchLines({ x: 20, y: 282, w: 140, h: 36 }, 60, 3, rnd)}"/></g>`;
  b += `<path data-trazo class="e-v" d="M34 258C70 250 100 244 126 240M30 270c30-6 70-12 110-14"/>`;
  b += `<path data-trazo class="e-c" d="${smooth(corteza, true)}"/>`;
  // rollos de canela atados con cordel
  [[150, 360, -14], [158, 388, -10], [146, 416, -6]].forEach(([x, y, a], i) => {
    const L = 210, R = 13;
    defs += `<clipPath id="can-r${i}"><rect x="${x}" y="${y - R}" width="${L}" height="${R * 2}"/></clipPath>`;
    b += `<g transform="rotate(${a} ${x} ${y})">`;
    b += `<rect data-trama class="e-canela" x="${x}" y="${y - R}" width="${L}" height="${R * 2}"/>`;
    b += `<g clip-path="url(#can-r${i})" data-trama><path class="e-t" d="${hatchLines({ x, y: y + 2, w: L, h: R }, 2, 2.2, rnd)}"/><path class="e-t" d="${hatchLines({ x, y: y - R, w: L, h: R * 2 }, 80, 9, rnd)}"/></g>`;
    b += `<path data-trazo class="e-v" d="M${x + 14} ${y - 5}H${x + L * 0.55}M${x + L * 0.4} ${y - 8}H${x + L - 12}"/>`;
    b += `<path data-trazo class="e-c" d="M${x} ${y - R}H${x + L}M${x} ${y + R}H${x + L}"/>`;
    b += `<path data-trazo class="e-l" d="M${x} ${y - R}c-7 0-9 6-9 ${R}s2 ${R} 9 ${R}c5 0 7-5 7-9s-3-7-6-7"/>`;
    b += `<ellipse data-trazo class="e-l" cx="${x + L}" cy="${y}" rx="5" ry="${R}"/>`;
    b += `<path data-trazo class="e-v" d="M${x + L - 3} ${y - 6}c4 2 4 10 0 12"/>`;
    b += `</g>`;
  });
  b += `<path data-trazo class="e-l" d="M236 352C232 372 234 400 240 432M244 352C240 372 242 400 248 432" style="stroke-width:.9"/>`;
  b += `<path data-trazo class="e-l" d="M240 432C250 444 270 448 290 444"/>`;
  return lamina(b, label, defs);
}

/** Minimapa de procedencia con los lugares marcados y Tarazá como referencia. */
export function miniMapa(lugares: string[], label: string): string {
  const L = mundo.lugares as Record<string, number[]>;
  const [tx, ty] = L.taraza;
  // carta antigua: retícula fina, costas a tinta sin relleno y una aguada tenue sobre tierra
  let b = '';
  for (let x = 20; x < 320; x += 40) b += `M${x} 0V170`;
  for (let y = 25; y < 170; y += 30) b += `M0 ${y}H320`;
  b = `<path d="${b}" fill="none" stroke="var(--tinta)" stroke-width=".3" stroke-dasharray="1 2.4" opacity=".55"/>`;
  b += `<path d="${mundo.land}" fill="var(--ambar-luz)" opacity=".28"/>`;
  b += `<path d="${mundo.land}" fill="none" stroke="var(--tinta)" stroke-width=".55" stroke-linejoin="round"/>`;
  // cruce de la fresa: travesías de Chile y Virginia a Bretaña
  if (lugares.includes('bretana')) {
    const [bx, by] = L.bretana;
    for (const k of ['chile', 'virginia']) {
      const [x, y] = L[k];
      b += `<path d="M${x} ${y}Q${(x + bx) / 2} ${Math.min(y, by) - 28} ${bx} ${by}" fill="none" stroke="var(--tinta)" stroke-width=".7" stroke-dasharray="2 2.2"/>`;
    }
  }
  // lugares: círculo de tinta con punto (como en un atlas grabado)
  lugares.forEach((k) => {
    const [x, y] = L[k];
    b += `<circle cx="${x}" cy="${y}" r="4.2" fill="none" stroke="var(--lacre)" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.5" fill="var(--lacre)"/>`;
  });
  b += `<path d="M${tx - 3.5} ${ty}h7M${tx} ${ty - 3.5}v7" stroke="var(--tinta)" stroke-width=".8"/><circle cx="${tx}" cy="${ty}" r="2" fill="var(--ambar)" stroke="var(--tinta)" stroke-width=".6"/>`;
  b += `<text x="${tx - 6}" y="${ty + 12}" text-anchor="end" font-family="'Aileron',sans-serif" font-style="italic" font-size="9" fill="var(--tinta)">Tarazá</text>`;
  return `<svg class="minimapa-svg" viewBox="${mundo.viewBox}" role="img" aria-label="${label}">${b}</svg>`;
}

/** Lupa de la mesa, grabada: aro de latón con filetes y trama, lente con reflejos en arco, mango torneado. */
export function lupaGrabada(): string {
  const rnd = mulberry32(77);
  let b = '';
  // sombra en el papel: trama suave desplazada
  b += `<clipPath id="lupa-sombra"><path d="M100 104a70 70 0 1 0 140 0a70 70 0 1 0 -140 0ZM154 162l50 76l14-8l-48-78Z" transform="translate(-6 10)"/></clipPath>`;
  b += `<path data-trama class="e-t" clip-path="url(#lupa-sombra)" style="opacity:.35" d="${hatchLines({ x: 80, y: 20, w: 160, h: 240 }, 40, 3.2, rnd)}"/>`;
  // aro: dos filetes y trama radial que lo sombrea por abajo a la derecha
  b += `<clipPath id="lupa-aro"><path clip-rule="evenodd" d="M14 90a76 76 0 1 0 152 0a76 76 0 1 0 -152 0ZM26 90a64 64 0 1 0 128 0a64 64 0 1 0 -128 0Z"/></clipPath>`;
  b += `<path data-aparece clip-path="url(#lupa-aro)" d="M0 0h200v200H0Z" fill="var(--oro-viejo)" opacity=".28"/>`;
  b += `<path data-trama class="e-t" clip-path="url(#lupa-aro)" d="${hatchLines({ x: 90, y: 60, w: 90, h: 110 }, 70, 2, rnd)}"/>`;
  b += `<circle data-trazo class="e-c" cx="90" cy="90" r="76"/><circle data-trazo class="e-l" cx="90" cy="90" r="64"/><circle data-trazo class="e-v" cx="90" cy="90" r="70"/>`;
  // lente: reflejos en arco y una trama muy leve en el borde inferior
  b += `<path data-trazo class="e-l" d="M46 64a52 52 0 0 1 30-26M44 78a50 50 0 0 1 6-10"/>`;
  b += `<clipPath id="lupa-lente"><circle cx="90" cy="90" r="63"/></clipPath>`;
  b += `<path data-trama class="e-t" clip-path="url(#lupa-lente)" style="opacity:.3" d="${hatchLines({ x: 60, y: 110, w: 100, h: 50 }, -30, 4, rnd)}"/>`;
  // virola y mango torneado con anillos
  b += `<path data-trazo class="e-l" d="M138 140l14 -9l10 15l-14 9Z"/>`;
  const mango = 'M150 152l14 -9l36 56c4 7 1 14 -5 17c-6 3 -13 1 -16 -6Z';
  b += `<clipPath id="lupa-mango"><path d="${mango}"/></clipPath>`;
  b += `<path data-aparece d="${mango}" fill="var(--ambar-profundo)" opacity=".25"/>`;
  b += `<path data-trama class="e-t" clip-path="url(#lupa-mango)" d="${hatchLines({ x: 150, y: 140, w: 60, h: 80 }, 57, 1.8, rnd)}"/>`;
  b += `<path data-trazo class="e-c" d="${mango}"/><path data-trazo class="e-v" d="M160 168l13 -8M168 181l13 -8M176 194l13 -8"/>`;
  return `<svg class="mesa__lupa especimen-svg" viewBox="0 0 220 250" aria-hidden="true"><style>.mesa__lupa .e-l{fill:none;stroke:var(--tinta);stroke-width:1.1;stroke-linecap:round}.mesa__lupa .e-c{fill:none;stroke:var(--tinta);stroke-width:1.5;stroke-linejoin:round}.mesa__lupa .e-v{fill:none;stroke:var(--tinta);stroke-width:.6}.mesa__lupa .e-t{fill:none;stroke:var(--tinta);stroke-width:.5;opacity:.6}</style>${b}</svg>`;
}
