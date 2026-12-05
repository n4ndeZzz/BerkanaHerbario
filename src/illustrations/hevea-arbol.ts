// Lámina gigante vertical: Hevea brasiliensis de la copa a la raíz.
// Grabado en línea con trama; cada parte (copa, tronco, raíz) se dibuja por separado al descender.
// Devuelve también la posición de los puntos de interés en coordenadas del viewBox.
import { leafletShape, smooth, jitter, quad, mulberry32, f, type Pt, type Rnd } from './engrave';

export const ARBOL_W = 600;
export const ARBOL_H = 2000;
const SUELO = 1600;

/** Posiciones de los puntos de interés (viewBox). */
export const PUNTOS_ARBOL: Record<string, Pt> = {
  hoja: [168, 300],
  nectarios: [238, 462],
  flores: [540, 600],
  fruto: [182, 712],
  corteza: [232, 1150],
  origen: [360, 1790],
};

/** Dos bordes desplazados de un eje (rama o pecíolo que se adelgaza). */
function ribbon(pts: Pt[], w0: number, w1: number): [Pt[], Pt[]] {
  const a: Pt[] = [], b: Pt[] = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], len = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    a.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w]);
    b.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w]);
  });
  return [a, b];
}

/** Rama de doble línea con trama de sombra en un costado. */
function limb(pts: Pt[], w0: number, w1: number, rnd: Rnd): string {
  const [a, b] = ribbon(pts, w0, w1);
  let s = `<path data-trazo class="a-linea" d="${smooth(jitter(a, rnd, 0.5))}"/>`;
  s += `<path data-trazo class="a-linea" d="${smooth(jitter(b, rnd, 0.5))}"/>`;
  // sombra: rayitas cortas pegadas al borde derecho
  let t = '';
  b.forEach((p, i) => {
    if (i % 2 || i === b.length - 1) return;
    const q = a[i];
    const k = 0.42;
    t += `M${f(p[0])} ${f(p[1])}L${f(p[0] + (q[0] - p[0]) * k + (rnd() - 0.5))} ${f(p[1] + (q[1] - p[1]) * k + 3)}`;
  });
  return s + `<path data-trama class="a-trama" d="${t}"/>`;
}

/** Hoja trifoliolada: pecíolo de B a J y tres folíolos en J. */
function trifoliate(B: Pt, J: Pt, L: number, rnd: Rnd, opts: { detalle?: boolean; glandulas?: boolean } = {}): string {
  const rot = (Math.atan2(J[0] - B[0], B[1] - J[1]) * 180) / Math.PI; // orientación del pecíolo (0 = arriba)
  const mid: Pt = [(B[0] + J[0]) / 2 + (rnd() - 0.5) * 8, (B[1] + J[1]) / 2 + (rnd() - 0.5) * 8];
  let s = `<path data-trazo class="a-linea a-linea--fina" d="${smooth(jitter(quad(B, mid, J, 8), rnd, 0.4))}"/>`;
  const spread = 36 + rnd() * 8;
  [[-spread, 0.88, -0.1], [0, 1, 0], [spread, 0.9, 0.1]].forEach(([da, k, asim]) => {
    const Ll = L * k, W = Ll * 0.38;
    const shape = leafletShape(Ll, W, { asim, acumen: 0.14 });
    const P = L * 0.08;
    let g = `<g transform="translate(${f(J[0])} ${f(J[1])}) rotate(${f(rot + da)}) translate(0 ${f(-P)})">`;
    g += `<path data-trazo class="a-linea a-linea--fina" d="M0 ${f(P)}L0 0"/>`;
    if (opts.detalle) g += `<path data-aparece d="${shape.outline}" class="a-aguada" opacity=".16"/>`;
    g += `<path data-trazo class="a-contorno${opts.detalle ? '' : ' a-contorno--fino'}" d="${shape.outline}"/>`;
    const midrib: Pt[] = shape.right.map((p, i) => [(p[0] + shape.left[i][0]) / 2, p[1]]);
    g += `<path data-trazo class="a-vena" d="${smooth(midrib.slice(0, -3))}"/>`;
    // sombra en la mitad derecha: rayas oblicuas del nervio al margen
    let h = '';
    const step = opts.detalle ? 0.035 : 0.07;
    for (let t = 0.06; t < 0.9; t += step) {
      const i = Math.round(t * (midrib.length - 1));
      const j = Math.min(midrib.length - 1, i + 2);
      const m = midrib[i], e = shape.right[j];
      h += `M${f(m[0] + 1)} ${f(m[1])}L${f(m[0] + (e[0] - m[0]) * 0.88)} ${f(e[1] + 1)}`;
    }
    g += `<path data-trama class="a-trama" d="${h}"/>`;
    if (opts.detalle) {
      let v = '';
      for (let t = 0.1; t < 0.88; t += 0.08) {
        const i = Math.round(t * (midrib.length - 1));
        const j = Math.min(midrib.length - 1, i + 3);
        const m = midrib[i], e = shape.left[j];
        v += smooth(quad(m, [m[0] + (e[0] - m[0]) * 0.5, m[1] - 2], [m[0] + (e[0] - m[0]) * 0.9, e[1] + 2], 4));
      }
      g += `<path data-trazo class="a-vena a-vena--fina" d="${v}"/>`;
    }
    g += `</g>`;
    s += g;
  });
  if (opts.glandulas) {
    const gl: Pt[] = [[J[0] - 4.5, J[1] + 3], [J[0] + 0.5, J[1] + 5.5], [J[0] + 5.5, J[1] + 2.5]];
    s += gl.map(([x, y]) => `<ellipse data-trazo class="a-linea a-linea--fina" cx="${f(x)}" cy="${f(y)}" rx="2.6" ry="2"/>`).join('');
    s += `<path data-aparece d="M${f(J[0] + 0.5)} ${f(J[1] + 10)}c2 2.6 2.8 4.2 2.8 5.5a2.8 2.8 0 0 1-5.6 0c0-1.3.8-2.9 2.8-5.5Z" class="a-nectar"/>`;
  }
  return s;
}

/** Florecilla acampanada de cinco lóbulos. */
function flor(x: number, y: number, r: number, rot: number): string {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.55 : r;
    pts.push([x + Math.sin(a) * rr, y - Math.cos(a) * rr]);
  }
  return smooth(pts, true);
}

export function heveaArbolSVG(label: string): string {
  const rnd = mulberry32(1876);
  let defs = '';
  let copa = '', tronco = '', raiz = '';

  // ── Tronco ────────────────────────────────────────────────────
  const top = 770;
  const media = (y: number): number => {
    const t = (y - top) / (SUELO - top);
    return 31 + 17 * t + Math.pow(Math.max(0, t - 0.84) / 0.16, 2.4) * 40; // ensancha y forma contrafuertes
  };
  const izq: Pt[] = [], der: Pt[] = [];
  for (let y = top; y <= SUELO; y += 34) {
    const wob = Math.sin(y / 97) * 2.2;
    izq.push([300 - media(y) + wob + (rnd() - 0.5) * 1.2, y]);
    der.push([300 + media(y) + wob + (rnd() - 0.5) * 1.2, y]);
  }
  izq.push([300 - 96, SUELO + 4]);
  der.push([300 + 98, SUELO + 4]);
  const contornoTronco = [...izq, ...der.slice().reverse()];
  defs += `<clipPath id="ar-tronco"><path d="${smooth(contornoTronco, true)}"/></clipPath>`;
  tronco += `<path data-trazo class="a-contorno" d="${smooth(izq)}"/>`;
  tronco += `<path data-trazo class="a-contorno" d="${smooth(der)}"/>`;
  // Corteza: estrías verticales onduladas y agrietadas, sombra cruzada a la derecha, lenticelas
  const YS = 1100; // altura del corte de sangría
  let estrias = '', sombra = '', lenticelas = '';
  for (let x = 200; x <= 400; x += 5 + rnd() * 2.4) {
    let y = top - 4;
    const ph = rnd() * 10;
    while (y < SUELO + 6) {
      const seg = 40 + rnd() * 120;
      const pts: Pt[] = [];
      for (let yy = y; yy <= Math.min(y + seg, SUELO + 6); yy += 14) pts.push([x + Math.sin(yy / 60 + ph) * 1.8 + (rnd() - 0.5) * 0.8, yy]);
      if (pts.length > 1 && !(y > YS - 150 && y < YS + 60 && Math.abs(x - 300) < 45)) estrias += smooth(pts);
      y += seg + 4 + rnd() * 10;
    }
  }
  for (let y = top; y < SUELO; y += 5) sombra += `M${f(314 + (rnd() - 0.5) * 4)} ${f(y + 8)}L${f(410)} ${f(y - 16)}`;
  for (let y = top; y < SUELO; y += 7) sombra += `M${f(330)} ${f(y - 10)}L${f(410)} ${f(y + 14)}`;
  for (let i = 0; i < 80; i++) {
    const y = top + 20 + rnd() * (SUELO - top - 60);
    const x = 300 + (rnd() - 0.5) * media(y) * 1.3;
    if (y > YS - 160 && y < YS + 120) continue;
    lenticelas += `M${f(x)} ${f(y)}h${f(3 + rnd() * 5)}`;
  }
  tronco += `<g clip-path="url(#ar-tronco)" data-trama><path class="a-trama a-trama--corteza" d="${estrias}"/><path class="a-trama a-trama--sombra" d="${sombra}"/><path class="a-lenticela" d="${lenticelas}"/></g>`;

  // ── Sangría: panel de corteza renovada, corte actual con látex, canal, bajante y taza ──
  const hw = media(YS) - 4;
  const xa = 300 - hw, xb = 300 + hw;
  const corteAt = (dy: number): Pt[] => quad([xa, YS + dy], [300, YS + 30 + dy], [xb, YS + 62 + dy], 10);
  let sangria = '';
  for (let k = 1; k <= 5; k++) {
    sangria += `<path data-trazo class="a-linea a-linea--fina a-cicatriz" d="${smooth(jitter(corteAt(-k * 24), rnd, 0.4))}"/>`;
  }
  const corte = corteAt(0);
  sangria += `<path data-trazo class="a-contorno" d="${smooth(corte)}"/>`;
  const yc = YS + 62; // extremo bajo del corte
  sangria += `<path data-trazo class="a-latex" d="${smooth(corte.map(([x, y]) => [x, y + 3.4] as Pt))}M${f(xb - 1)} ${yc + 5}C${f(xb)} ${yc + 22} ${f(xb)} ${yc + 40} ${f(xb)} ${yc + 56}"/>`;
  // bajante metálico
  sangria += `<path data-trazo class="a-linea" d="M${f(xb - 8)} ${yc + 56}l18 1l-5 8l-12-1Z"/>`;
  const gota = (x: number, y: number): string => `<path class="a-gota" d="M${f(x)} ${f(y)}c1.8 2.4 2.6 3.8 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.2.8-2.6 2.6-5Z"/>`;
  sangria += `<g data-aparece>${gota(xb + 2, yc + 72)}${gota(xb + 2, yc + 88)}</g>`;
  // taza colgada con alambre alrededor del tronco
  const tx = xb + 4, ty = yc + 112;
  sangria += `<path data-trazo class="a-linea a-linea--fina" d="M${f(tx - 28)} ${ty}C${f(tx - 40)} ${ty - 14} ${f(xa + 20)} ${ty - 16} ${f(xa)} ${ty - 10}M${f(tx + 28)} ${ty}C${f(tx + 34)} ${ty - 10} ${f(tx + 36)} ${ty - 14} ${f(tx + 30)} ${ty - 22}"/>`;
  sangria += `<path data-trazo class="a-contorno" d="M${f(tx - 29)} ${ty}C${f(tx - 27)} ${ty + 30} ${f(tx - 13)} ${ty + 40} ${f(tx)} ${ty + 40}C${f(tx + 13)} ${ty + 40} ${f(tx + 27)} ${ty + 30} ${f(tx + 29)} ${ty}"/>`;
  sangria += `<ellipse data-trazo class="a-linea" cx="${f(tx)}" cy="${ty}" rx="29" ry="6"/>`;
  sangria += `<ellipse data-aparece class="a-latex-relleno" cx="${f(tx)}" cy="${ty + 1.6}" rx="24.5" ry="4"/>`;
  sangria += `<path data-trama class="a-trama" d="${Array.from({ length: 11 }, (_, i) => `M${f(tx + 3 + i * 2.4)} ${f(ty + 6 + i * 0.4)}L${f(tx + 1 + i * 2.5)} ${f(ty + 37 - Math.abs(i - 5) * 1.4)}`).join('')}"/>`;
  tronco += sangria;

  // ── Copa: ramas principales ───────────────────────────────────
  const ramas: { pts: Pt[]; w0: number; w1: number }[] = [
    { pts: quad([284, 800], [222, 660], [150, 566], 16), w0: 26, w1: 6 },
    { pts: quad([292, 790], [236, 560], [262, 300], 18), w0: 28, w1: 6 },
    { pts: quad([314, 800], [380, 650], [452, 474], 16), w0: 26, w1: 6 },
    { pts: quad([304, 780], [372, 480], [344, 170], 18), w0: 24, w1: 5 },
  ];
  ramas.forEach((r) => { copa += limb(r.pts, r.w0, r.w1, rnd); });
  // ramitas finas hacia los grupos de hojas
  const ramitas: [Pt, Pt, Pt][] = [
    [[262, 300], [240, 250], [214, 196]],
    [[262, 300], [290, 262], [300, 220]],
    [[344, 170], [330, 130], [306, 96]],
    [[344, 170], [372, 140], [404, 118]],
    [[452, 474], [480, 430], [500, 380]],
    [[452, 474], [430, 420], [418, 360]],
    [[150, 566], [118, 540], [86, 500]],
    [[150, 566], [154, 520], [176, 480]],
    [[350, 448], [390, 400], [416, 300]],
    [[351, 294], [390, 250], [440, 230]],
    [[206, 648], [166, 640], [100, 600]],
  ];
  ramitas.forEach(([a, c, b]) => {
    copa += `<path data-trazo class="a-linea" d="${smooth(jitter(quad(a, c, b, 8), rnd, 0.6))}"/>`;
  });
  // grupos de hojas en abanico al final de cada ramita
  const grupos: { at: Pt; dir: number; n: number; L: number }[] = [
    { at: [214, 196], dir: -30, n: 4, L: 66 },
    { at: [300, 220], dir: 5, n: 3, L: 60 },
    { at: [306, 96], dir: -20, n: 4, L: 58 },
    { at: [404, 118], dir: 40, n: 4, L: 62 },
    { at: [500, 380], dir: 30, n: 4, L: 62 },
    { at: [418, 360], dir: -5, n: 3, L: 56 },
    { at: [86, 500], dir: -55, n: 4, L: 62 },
    { at: [176, 480], dir: -10, n: 2, L: 52 },
    { at: [416, 300], dir: 20, n: 3, L: 58 },
    { at: [440, 230], dir: 55, n: 4, L: 60 },
    { at: [100, 600], dir: -80, n: 3, L: 56 },
  ];
  grupos.forEach((g) => {
    for (let i = 0; i < g.n; i++) {
      const a = ((g.dir + (i - (g.n - 1) / 2) * 42 + (rnd() - 0.5) * 12) * Math.PI) / 180;
      const pl = g.L * (0.7 + rnd() * 0.3);
      const J: Pt = [g.at[0] + Math.sin(a) * pl, g.at[1] - Math.cos(a) * pl];
      copa += trifoliate(g.at, J, g.L * (0.85 + rnd() * 0.25), rnd);
    }
  });
  // Hoja de detalle (puntos 1 y 2): grande, con glándulas y gota de néctar
  copa += trifoliate([255, 528], [205, 434], 128, rnd, { detalle: true, glandulas: true });

  // Panícula de flores (punto 3), colgando de la rama derecha
  const eje = quad([452, 474], [492, 500], [500, 640], 12);
  copa += `<path data-trazo class="a-linea" d="${smooth(jitter(eje, rnd, 0.4))}"/>`;
  let flores = '';
  let pedicelos = '';
  eje.forEach((p, i) => {
    if (i < 2) return;
    const side = i % 2 ? 1 : -1;
    const len = 16 + rnd() * 12 - i * 0.4;
    const end: Pt = [p[0] + side * len, p[1] + 6 + rnd() * 6];
    pedicelos += smooth(quad(p, [p[0] + side * len * 0.5, p[1] - 2], end, 4));
    // terminal: flor femenina (mayor); alrededor, masculinas
    flores += `<path class="a-flor a-flor--fem" d="${flor(end[0], end[1], 5.4, rnd() * 36)}"/>`;
    for (let k = 0; k < 3; k++) {
      const fx = p[0] + side * len * (0.3 + k * 0.2) + (rnd() - 0.5) * 6;
      const fy = p[1] + (rnd() - 0.2) * 9;
      flores += `<path class="a-flor" d="${flor(fx, fy, 2.6 + rnd(), rnd() * 36)}"/>`;
    }
  });
  copa += `<path data-trazo class="a-linea a-linea--fina" d="${pedicelos}"/>`;
  copa += `<g data-aparece>${flores}</g>`;

  // Fruto (punto 4): cápsula de tres lóbulos que se abre y lanza semillas
  const C: Pt = [132, 668];
  copa += `<path data-trazo class="a-linea" d="${smooth(jitter(quad([150, 566], [150, 610], [C[0] + 4, C[1] - 26], 6), rnd, 0.3))}"/>`;
  const capsula: Pt[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 26 * (0.84 + 0.16 * Math.cos(3 * (a - 0.4)));
    capsula.push([C[0] + Math.sin(a) * r, C[1] - Math.cos(a) * r]);
  }
  defs += `<clipPath id="ar-capsula"><path d="${smooth(capsula, true)}"/></clipPath>`;
  copa += `<path data-trazo class="a-contorno" d="${smooth(capsula, true)}"/>`;
  let suturas = '';
  for (let k = 0; k < 3; k++) {
    const a = 0.4 + Math.PI / 3 + (k * 2 * Math.PI) / 3;
    suturas += `M${f(C[0])} ${f(C[1])}L${f(C[0] + Math.sin(a) * 22)} ${f(C[1] - Math.cos(a) * 22)}`;
  }
  copa += `<path data-trazo class="a-linea a-linea--fina" d="${suturas}"/>`;
  copa += `<g clip-path="url(#ar-capsula)" data-trama><path class="a-trama" d="${Array.from({ length: 16 }, (_, i) => `M${f(C[0] - 4 + i * 2.2)} ${f(C[1] - 30)}l14 60`).join('')}"/></g>`;
  // estallido y trayectorias de las semillas
  copa += `<path data-trama class="a-linea a-linea--fina" d="M${C[0] - 30} ${C[1] - 18}l-8 -6M${C[0] - 33} ${C[1] + 2}l-10 0M${C[0] - 28} ${C[1] + 20}l-8 6M${C[0] + 6} ${C[1] + 30}l2 9"/>`;
  const semillas: [Pt, Pt][] = [[[40, 600], [80, 560]], [[26, 700], [60, 640]], [[78, 770], [86, 720]]];
  semillas.forEach(([end, ctrl], i) => {
    copa += `<path data-trama class="a-trayecto" d="M${C[0] - 24} ${C[1]}Q${ctrl[0]} ${ctrl[1]} ${end[0]} ${end[1]}"/>`;
    copa += `<g data-aparece transform="translate(${end[0]} ${end[1]}) rotate(${-30 + i * 40})"><ellipse class="a-semilla" rx="7" ry="5"/><path class="a-moteado" d="M-3 -1h1.6M1 1.5h1.4M-1 2.6h1M2.4 -2h1"/></g>`;
  });

  // ── Suelo y raíces ────────────────────────────────────────────
  const suelo: Pt[] = [];
  for (let x = 30; x <= 570; x += 18) suelo.push([x, SUELO + (rnd() - 0.5) * 4]);
  raiz += `<path data-trazo class="a-contorno" d="${smooth(suelo)}"/>`;
  let pasto = '';
  for (let i = 0; i < 26; i++) {
    const x = 40 + rnd() * 520;
    if (x > 205 && x < 395) continue;
    const h = 6 + rnd() * 10;
    pasto += `M${f(x)} ${SUELO}l${f(-2 - rnd() * 3)} ${f(-h)}M${f(x + 1)} ${SUELO}l${f(1 + rnd() * 2)} ${f(-h * 1.2)}M${f(x + 2)} ${SUELO}l${f(3 + rnd() * 3)} ${f(-h * 0.8)}`;
  }
  raiz += `<path data-trazo class="a-linea a-linea--fina" d="${pasto}"/>`;
  // tierra punteada que se aclara al bajar
  let tierra = '';
  for (let i = 0; i < 900; i++) {
    const y = SUELO + 6 + Math.pow(rnd(), 1.8) * 380;
    const x = 40 + rnd() * 520;
    tierra += `M${f(x)} ${f(y)}h.6`;
  }
  raiz += `<path data-trama class="a-punteado" d="${tierra}"/>`;
  // raíces: pivotante + laterales que se ramifican
  const raices: string[] = [];
  const crecer = (p: Pt, ang: number, len: number, w: number, depth: number): void => {
    const a = (ang * Math.PI) / 180;
    const end: Pt = [p[0] + Math.sin(a) * len, p[1] + Math.cos(a) * len];
    const c: Pt = [(p[0] + end[0]) / 2 + (rnd() - 0.5) * len * 0.3, (p[1] + end[1]) / 2 + (rnd() - 0.5) * len * 0.15];
    raices.push(`<path data-trazo class="a-raiz" stroke-width="${f(w)}" d="${smooth(jitter(quad(p, c, end, 8), rnd, 0.8))}"/>`);
    if (depth <= 0 || w < 0.9) return;
    const n = depth > 2 ? 2 : 2 + Math.round(rnd());
    for (let i = 0; i < n; i++) {
      const t = 0.45 + rnd() * 0.5;
      const q: Pt = [p[0] + (end[0] - p[0]) * t, p[1] + (end[1] - p[1]) * t];
      crecer(q, ang + (rnd() < 0.5 ? -1 : 1) * (18 + rnd() * 30), len * (0.45 + rnd() * 0.2), w * 0.55, depth - 1);
    }
    crecer(end, ang + (rnd() - 0.5) * 24, len * 0.55, w * 0.62, depth - 1);
  };
  crecer([300, SUELO + 2], 0, 220, 7, 3);
  [[-74, 150, 5], [-58, 170, 5], [62, 170, 5], [78, 150, 5], [-30, 160, 4], [30, 150, 4]].forEach(([ang, len, w], i) => {
    crecer([300 + (ang < 0 ? -1 : 1) * (40 + i * 6), SUELO + 4], ang, len, w, 2);
  });
  raiz += raices.join('');

  return `<svg class="lamina-svg arbol-svg" viewBox="0 0 ${ARBOL_W} ${ARBOL_H}" role="img" aria-label="${label}">
  <defs>${defs}</defs>
  <style>
    .a-linea,.a-contorno,.a-vena,.a-raiz,.a-latex{fill:none;stroke:var(--trazo);stroke-linecap:round;stroke-linejoin:round}
    .a-contorno{stroke-width:2.1}.a-contorno--fino{stroke-width:1.3}
    .a-linea{stroke-width:1.4}.a-linea--fina{stroke-width:.9}
    .a-vena{stroke-width:.8;opacity:.85}.a-vena--fina{stroke-width:.6;opacity:.7}
    .a-cicatriz{opacity:.55}
    .a-trama{fill:none;stroke:var(--trazo);stroke-width:.6;opacity:.5}
    .a-trama--corteza{opacity:.6;stroke-width:.8}.a-trama--sombra{opacity:.45}
    .a-lenticela{fill:none;stroke:var(--trazo);stroke-width:1.6;stroke-linecap:round;opacity:.7}
    .a-punteado{fill:none;stroke:var(--trazo);stroke-width:1.2;stroke-linecap:round;opacity:.5}
    .a-raiz{stroke-width:1.4}
    .a-aguada{fill:var(--hoja-nueva);stroke:none}
    .a-nectar{fill:var(--ambar);stroke:var(--trazo);stroke-width:.6}
    .a-latex{stroke:var(--latex);stroke-width:2}
    .a-latex-relleno,.a-gota{fill:var(--latex)}
    .a-flor{fill:color-mix(in srgb,var(--oro-viejo) 45%,transparent);stroke:var(--trazo);stroke-width:.7}
    .a-flor--fem{fill:color-mix(in srgb,var(--oro-viejo) 70%,transparent)}
    .a-trayecto{fill:none;stroke:var(--trazo);stroke-width:.9;stroke-dasharray:2 5;opacity:.75}
    .a-semilla{fill:color-mix(in srgb,var(--ambar-profundo) 70%,transparent);stroke:var(--trazo);stroke-width:1}
    .a-moteado{fill:none;stroke:var(--trazo);stroke-width:1.1;stroke-linecap:round}
  </style>
  <g data-parte="copa">${copa}</g>
  <g data-parte="tronco">${tronco}</g>
  <g data-parte="raiz">${raiz}</g>
</svg>`;
}
