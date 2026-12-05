// Viñetas grabadas para los hitos del capítulo VIII (historia de la hidromiel).
// Mismo oficio que la hoja del Fig. 1: trazo fino con temblor, trama que sigue la forma,
// punteado y aguada difusa muy tenue; sin rellenos planos.
import {
  smooth, jitter, hatchLines, stipple, mulberry32, f, quad, leafletShape, type Pt, type Rnd, type Perfil,
  silueta, radioEn, tramaDeForma, arcosDeForma, elipse, sombraSuelo, filtroAguada, aguada, llamada, bordes, abeja,
} from './grabado';

const VB = '0 0 260 220';
const SUELO = 204;
const viñeta = (id: string, b: string, defs = ''): string =>
  `<svg class="lamina-svg hito-svg" data-vineta="${id}" viewBox="${VB}" aria-hidden="true" focusable="false"><defs>${defs}</defs>${b}</svg>`;

/** Vasija completa: sombra, aguada, trama de forma, arcos, punteado y contorno. */
function vasija(id: string, p: Perfil, rnd: Rnd, o: { color?: string; punteado?: number; suelo?: boolean } = {}): { defs: string; body: string; contorno: string } {
  const contorno = silueta(p, rnd, 0.4);
  const top = p.pts[0][1], bottom = p.pts[p.pts.length - 1][1];
  const clip = `${id}-v`;
  let defs = `<clipPath id="${clip}"><path d="${contorno}"/></clipPath>` + filtroAguada(`${id}-a`, 22, 5);
  let body = '';
  if (o.suelo !== false) { const s = sombraSuelo(id, p.cx, SUELO, p.pts[p.pts.length - 1][0] * 1.5 + 8, rnd, 14); defs += s.defs; body += s.body; }
  body += aguada(contorno, `${id}-a`, o.color ?? 'var(--ambar-profundo)', 0.1);
  let puntos = '';
  for (let i = 0; i < (o.punteado ?? 160); i++) {
    const y = top + rnd() * (bottom - top);
    const u = 0.3 + Math.pow(rnd(), 0.55) * 0.68;
    puntos += `M${f(p.cx + radioEn(p, y) * u)} ${f(y)}h.45`;
  }
  body += `<g data-trama clip-path="url(#${clip})">`
    + `<path class="gr-trama" d="${tramaDeForma(p, 0.42, 0.97, 9, top, bottom, rnd)}"/>`
    + `<path class="gr-trama gr-trama--fina" d="${arcosDeForma(p, top + 10, bottom - 4, 7, rnd)}"/>`
    + `<path class="gr-punteado" d="${puntos}"/>`
    + `<path class="gr-trama gr-trama--fina" d="${tramaDeForma(p, -0.97, -0.86, 2, top + 6, bottom - 6, rnd, 1)}"/>`
    + `</g>`;
  body += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  return { defs, body, contorno };
}

/** Asa en lazo (doble trazo). */
function asa(a: Pt, c: Pt, b: Pt, rnd: Rnd, grosor = 3): string {
  const eje = quad(a, c, b, 12);
  const { a: e1, b: e2 } = bordes(eje, () => grosor);
  return `<path data-trazo class="gr-linea" d="${smooth(jitter(e1, rnd, 0.2))}"/><path data-trazo class="gr-fina" d="${smooth(jitter(e2, rnd, 0.2))}"/>`;
}

/** Gota con trama y, si es de miel, aguada ámbar. */
function gota(x: number, y: number, s: number, rnd: Rnd, miel: boolean, filtro: string): string {
  const d = `M${f(x)} ${f(y)}c${f(s * 0.6)} ${f(s * 0.85)} ${f(s)} ${f(s * 1.35)} ${f(s)} ${f(s * 1.85)}a${f(s)} ${f(s)} 0 0 1 ${f(-s * 2)} 0c0 ${f(-s * 0.5)} ${f(s * 0.4)} ${f(-s)} ${f(s)} ${f(-s * 1.85)}Z`;
  const id = `g${Math.round(x)}${Math.round(y)}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
    + (miel ? aguada(d, filtro, 'var(--ambar)', 0.35) : '')
    + `<g data-trama clip-path="url(#${id})"><path class="gr-trama" d="${hatchLines({ x: x - s, y: y, w: s * 2, h: s * 3 }, miel ? 70 : 0, miel ? 1.8 : 2.6, rnd)}"/></g>`
    + `<path data-trazo class="gr-linea gr-linea--fina" d="${d}"/>`;
}

/** Folíolo grabado (como los de la hoja del Fig. 1, en pequeño). */
function foliolo(id: string, x: number, y: number, ang: number, L: number, W: number, rnd: Rnd, filtro: string): { defs: string; body: string } {
  const s = leafletShape(L, W, { acumen: 0.12 });
  const clip = `${id}-c`;
  const defs = `<clipPath id="${clip}"><path d="${s.outline}"/></clipPath><clipPath id="${clip}m"><rect x="0" y="${-L}" width="${W}" height="${L}"/></clipPath>`;
  const mid: Pt[] = s.right.map((p, i) => [(p[0] + s.left[i][0]) / 2, p[1]]);
  let venas = '';
  for (let t = 0.15; t < 0.85; t += 0.16) {
    const i = Math.round(t * (mid.length - 1)), m = mid[i];
    for (const side of [1, -1]) { const e = (side === 1 ? s.right : s.left)[Math.min(mid.length - 1, i + 3)]; venas += smooth(quad(m, [m[0] + (e[0] - m[0]) * 0.4, m[1] - 2], [m[0] + (e[0] - m[0]) * 0.85, e[1] + 1], 4)); }
  }
  const body = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">`
    + aguada(s.outline, filtro, 'var(--hoja-nueva)', 0.25)
    + `<g data-trama clip-path="url(#${clip})"><g clip-path="url(#${clip}m)"><path class="gr-trama" d="${hatchLines({ x: 0, y: -L, w: W, h: L }, -58, 1.9, rnd)}"/></g></g>`
    + `<path data-trazo class="gr-linea gr-linea--fina" d="${s.outline}"/>`
    + `<path data-trazo class="gr-fina" d="${smooth(mid.slice(0, -2))}"/>`
    + `<path data-trazo class="gr-fina" d="${venas}" style="opacity:.8"/>`
    + `</g>`;
  return { defs, body };
}

// ── Hitos ─────────────────────────────────────────────────────────

/** Jiahu: jarra neolítica de cuello corto con asas, y una panícula de arroz. */
export function vinetaJiahu(): string {
  const rnd = mulberry32(7000);
  const p: Perfil = { cx: 104, caliz: 0, nivel: 0, pts: [[20, 40], [17, 52], [22, 62], [46, 84], [60, 110], [60, 140], [50, 166], [32, 186], [26, 192]] };
  const v = vasija('jiahu', p, rnd);
  let b = v.body;
  b += elipse(p.cx, 40, 20, rnd, 'gr-linea', 'gr-fina', 0.22);
  b += asa([60, 96], [38, 102], [52, 122], rnd) + asa([148, 96], [170, 102], [156, 122], rnd);
  // banda incisa en zigzag
  let zz = '';
  for (let x = 62, k = 0; x < 146; x += 7, k++) zz += `${k ? 'L' : 'M'}${f(x)} ${f(radioEn(p, 96) > 0 ? 92 + (k % 2) * 6 : 92)}`;
  b += `<path data-trazo class="gr-fina" d="${zz}"/>`;
  // panícula de arroz (Oryza sativa): tallo arqueado y granos colgantes en ramillas
  const tallo = quad([212, 204], [214, 130], [236, 78], 12);
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="${smooth(jitter(tallo, rnd, 0.3))}"/>`;
  let ram = '', granos = '';
  [5, 7, 9, 11].forEach((i, k) => {
    const [x, y] = tallo[i];
    const s = k % 2 ? 1 : -1;
    const fin: Pt = [x + s * (14 + k * 2), y + 26 + k * 3];
    ram += smooth(quad([x, y], [x + s * 10, y + 4], fin, 6));
    for (let g = 0; g < 4; g++) {
      const t = 0.35 + g * 0.2;
      const gx = x + (fin[0] - x) * t + s * 3, gy = y + (fin[1] - y) * t * t + 4;
      granos += `M${f(gx)} ${f(gy - 4)}c2.4 1 2.4 7 0 8c-2.4 -1 -2.4 -7 0 -8Z`;
    }
  });
  b += `<path data-trazo class="gr-fina" d="${ram}"/><path data-trazo class="gr-linea gr-linea--fina" d="${granos}"/>`;
  b += `<path data-trazo class="gr-fina" d="M212 204q-12 -14 -14 -40M212 204q10 -18 22 -30"/>`;
  return viñeta('jiahu', b, v.defs);
}

/** *médʰu: árbol de la palabra, grabado como una rama con su raíz. */
export function vinetaMedhu(): string {
  const rnd = mulberry32(3100);
  const ramas: [string, number, number][] = [['mead', 52, 54], ['Met', 118, 30], ['медовуха', 196, 52], ['μέθυ', 222, 140], ['mjöður', 40, 144]];
  let b = '';
  // tronco con trama
  const eje = quad([130, 172], [128, 140], [130, 108], 10);
  const tr = bordes(eje, (t) => 5 - t * 2.5);
  b += `<clipPath id="medhu-t"><path d="${tr.forma}"/></clipPath>`;
  b += `<g data-trama clip-path="url(#medhu-t)"><path class="gr-trama" d="${hatchLines({ x: 120, y: 100, w: 20, h: 80 }, 80, 1.8, rnd)}"/></g>`;
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(tr.a, rnd, 0.3))}"/><path data-trazo class="gr-linea" d="${smooth(jitter(tr.b, rnd, 0.3))}"/>`;
  // raíces finas
  b += `<path data-trazo class="gr-fina" d="M126 172q-14 6-26 4M134 172q12 8 28 6M128 174q-2 8-8 12M132 174q4 8 10 10"/>`;
  ramas.forEach(([w, x, y]) => {
    const desde: Pt = [130, y > 80 ? 150 : 112];
    const pts = quad(desde, [(130 + x) / 2, y > 80 ? desde[1] - 22 : Math.max(y, 70) + 14], [x + (x < 130 ? 20 : -20), y - 18], 10);
    b += `<path data-trazo class="gr-linea gr-linea--fina" d="${smooth(jitter(pts, rnd, 0.35))}"/>`;
    b += `<text data-aparece class="gr-texto" x="${x}" y="${y}" text-anchor="middle" style="font-size:19px">${w}</text>`;
  });
  b += `<text data-aparece class="gr-texto" x="130" y="204" text-anchor="middle" style="font-size:26px">*médʰu</text>`;
  return viñeta('medhu', b);
}

/** Hydromeli: ánfora con asas y greca; gota de agua y gota de miel. */
export function vinetaHydromeli(): string {
  const rnd = mulberry32(77);
  const p: Perfil = { cx: 130, caliz: 0, nivel: 0, pts: [[9, 22], [10, 36], [26, 54], [36, 76], [37, 108], [30, 144], [17, 176], [7, 196], [4, 204]] };
  const v = vasija('anfora', p, rnd, { suelo: false });
  const defs = v.defs + filtroAguada('anfora-g', 6, 1.4);
  let b = v.body;
  b += elipse(p.cx, 22, 9, rnd, 'gr-linea', 'gr-fina', 0.3);
  b += asa([121, 30], [100, 34], [104, 62], rnd, 2.4) + asa([139, 30], [160, 34], [156, 62], rnd, 2.4);
  // greca (meandro) fina sobre el hombro
  let greca = `M${f(p.cx - 30)} 96`;
  for (let i = 0; i < 6; i++) greca += 'h5v-5h5v5';
  b += `<path data-trazo class="gr-fina" d="${greca}"/><path data-trazo class="gr-fina" d="M${p.cx - 33} 99Q${p.cx} 104 ${p.cx + 33} 99M${p.cx - 33} 87Q${p.cx} 92 ${p.cx + 33} 87"/>`;
  b += `<path data-trazo class="gr-fina" d="M${p.cx - 6} 204h12"/>`;
  b += gota(52, 60, 9, rnd, false, 'anfora-g') + gota(208, 60, 9, rnd, true, 'anfora-g');
  b += `<text data-aparece class="gr-texto" x="52" y="110" text-anchor="middle">ὕδωρ</text><text data-aparece class="gr-texto" x="208" y="110" text-anchor="middle">μέλι</text>`;
  return viñeta('hydromeli', b, defs);
}

/** Edda: la olla Óðrerir y las tinajas Són y Boðn, donde los enanos guardaron el hidromiel. */
export function vinetaKvasir(): string {
  const rnd = mulberry32(13);
  // tinajas de duelas, al fondo
  const tinaja = (id: string, cx: number, top: number, r: number, alto: number): { defs: string; body: string } => {
    const p: Perfil = { cx, caliz: 0, nivel: 0, pts: [[r, top], [r * 1.04, top + alto * 0.5], [r * 0.96, top + alto]] };
    const contorno = silueta(p, rnd, 0.3);
    const clip = `${id}-c`;
    let body = `<g data-trama clip-path="url(#${clip})"><path class="gr-trama" d="${tramaDeForma(p, 0.45, 0.97, 6, top, top + alto, rnd)}"/></g>`;
    let duelas = '';
    for (let u = -0.7; u <= 0.71; u += 0.35) duelas += smooth(jitter([[cx + r * u, top + 2], [cx + r * u * 1.03, top + alto * 0.5], [cx + r * u * 0.96, top + alto - 1]], rnd, 0.3));
    body += `<path data-trazo class="gr-fina" d="${duelas}"/>`;
    for (const t of [0.2, 0.8]) body += elipse(cx, top + alto * t, radioEn(p, top + alto * t), rnd, 'gr-linea gr-linea--fina', 'gr-fina', 0.08);
    body += `<path data-trazo class="gr-linea" d="${contorno}"/>` + elipse(cx, top, r, rnd, 'gr-linea gr-linea--fina', 'gr-fina', 0.18);
    return { defs: `<clipPath id="${clip}"><path d="${contorno}"/></clipPath>`, body };
  };
  const t1 = tinaja('son', 32, 112, 22, 64), t2 = tinaja('bodn', 228, 116, 20, 60);
  // olla al frente, con asa de arco
  const p: Perfil = { cx: 130, caliz: 5, nivel: 104, pts: [[52, 96], [56, 108], [58, 128], [52, 156], [38, 176], [26, 184]] };
  const v = vasija('odrerir', p, rnd, { punteado: 120 });
  let defs = t1.defs + t2.defs + v.defs + filtroAguada('odrerir-l', 8, 2);
  let b = t1.body + t2.body;
  const s = sombraSuelo('kv', 130, SUELO - 12, 60, rnd, 10);
  defs += s.defs; b += s.body;
  b += v.body;
  // superficie del hidromiel en la boca
  defs += `<clipPath id="odrerir-s"><ellipse cx="130" cy="104" rx="48" ry="7"/></clipPath>`;
  b += `<g clip-path="url(#odrerir-s)"><rect data-aparece x="80" y="94" width="100" height="20" fill="var(--ambar-luz)" opacity=".35" filter="url(#odrerir-l)"/><path data-trama class="gr-trama gr-trama--liquido" d="${hatchLines({ x: 80, y: 94, w: 100, h: 20 }, 0, 2.4, rnd)}"/></g>`;
  b += elipse(130, 96, 52, rnd, 'gr-linea', 'gr-fina', 0.16);
  b += elipse(130, 104, 48, rnd, 'gr-fina', 'gr-fina', 0.15);
  // asa de arco y argollas
  const arco = quad([80, 104], [130, 22], [180, 104], 16);
  const ar = bordes(arco, () => 1.6);
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="${smooth(jitter(ar.a, rnd, 0.3))}"/><path data-trazo class="gr-fina" d="${smooth(jitter(ar.b, rnd, 0.3))}"/>`;
  b += `<circle data-trazo class="gr-linea gr-linea--fina" cx="79" cy="106" r="4"/><circle data-trazo class="gr-linea gr-linea--fina" cx="181" cy="106" r="4"/>`;
  b += `<g data-aparece class="gr-texto" style="font-size:19px"><text x="130" y="218" text-anchor="middle">Óðrerir</text><text x="32" y="100" text-anchor="middle">Són</text><text x="228" y="104" text-anchor="middle">Boðn</text></g>`;
  return viñeta('kvasir', b, defs);
}

/** Balché: vaso de mármol con asas de voluta y una hoja de Lonchocarpus. */
export function vinetaBalche(): string {
  const rnd = mulberry32(850);
  const p: Perfil = { cx: 170, caliz: 0, nivel: 0, pts: [[40, 70], [37, 80], [37, 172], [40, 182], [42, 190]] };
  const v = vasija('balche', p, rnd, { color: 'var(--papel-salvia-sombra)', punteado: 220 });
  let defs = v.defs + filtroAguada('balche-h', 6, 1.6, 4);
  let b = v.body;
  b += elipse(p.cx, 70, 40, rnd, 'gr-linea', 'gr-fina', 0.18);
  // volutas talladas (asas) y banda de espirales
  const voluta = (x: number, y: number, s: number): string => `M${f(x)} ${f(y)}c${f(s * 14)} -2 ${f(s * 16)} 16 ${f(s * 4)} 18c${f(-s * 8)} 1 ${f(-s * 8)} -9 ${f(-s * 1)} -9`;
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="${voluta(207, 96, 1)}${voluta(207, 136, 1)}${voluta(133, 96, -1)}${voluta(133, 136, -1)}"/>`;
  let espiral = '';
  for (let x = 142; x < 200; x += 18) espiral += `M${x} 122c0-8 12-8 12 0s-8 6-8 1`;
  b += `<path data-trazo class="gr-fina" d="${espiral}M134 108h72M134 134h72"/>`;
  // hoja compuesta imparipinnada de Lonchocarpus
  const raquis = quad([40, 206], [44, 130], [92, 44], 14);
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="${smooth(jitter(raquis, rnd, 0.3))}"/>`;
  [3, 6, 9, 12].forEach((i, k) => {
    const [x, y] = raquis[i];
    for (const s of [-1, 1]) {
      const fo = foliolo(`lon${k}${s}`, x, y, s * 64 + 18, 34, 14, rnd, 'balche-h');
      defs += fo.defs; b += fo.body;
    }
  });
  const fin = foliolo('lonT', 92, 44, 30, 36, 15, rnd, 'balche-h');
  defs += fin.defs; b += fin.body;
  return viñeta('balche', b, defs);
}

/** Abejas sin aguijón: tubo de cera de la entrada al nido y una Melipona. */
export function vinetaMelipona(): string {
  const rnd = mulberry32(1492);
  let b = '';
  // tronco: corteza con trazos ondulados verticales
  let corteza = '';
  for (let x = 4; x < 62; x += 7 + rnd() * 4) {
    const pts: Pt[] = [];
    for (let y = 0; y <= 220; y += 20) pts.push([x + Math.sin(y * 0.05 + x) * 2, y]);
    corteza += smooth(jitter(pts, rnd, 0.8));
  }
  b += `<path data-trama class="gr-trama" d="${corteza}"/>`;
  b += `<path data-trazo class="gr-contorno" d="${smooth(jitter([[70, 0], [66, 60], [72, 130], [68, 220]], rnd, 0.6))}"/>`;
  // tubo de cera (trompetilla) con anillos y punteado
  const tubo = bordes(quad([68, 104], [86, 102], [104, 96], 10), (t) => 6 + t * 5);
  b += `<clipPath id="mel-tubo"><path d="${tubo.forma}"/></clipPath>`;
  b += `<g data-trama clip-path="url(#mel-tubo)"><path class="gr-punteado" d="${stipple(88, 100, 16, 80, rnd, 0.5)}"/></g>`;
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(tubo.a, rnd, 0.3))}"/><path data-trazo class="gr-linea" d="${smooth(jitter(tubo.b, rnd, 0.3))}"/>`;
  b += `<ellipse data-trazo class="gr-linea gr-linea--fina" cx="105" cy="96" rx="3.4" ry="11"/>`;
  b += `<path data-trazo class="gr-fina" d="M82 93q2 9 0 18M93 90q2 11 0 21"/>`;
  // Melipona de perfil (kit de grabado)
  const cx = 184, cy = 126;
  b += `<g transform="translate(${cx} ${cy}) rotate(-24) scale(1.25)">${abeja('mel', rnd, 'mel-a')}</g>`;
  b += llamada([cx + 6, cy + 30], [244, 200], ['xunán kab'], 'end', 18);
  return viñeta('meliponas', b, filtroAguada('mel-a', 5, 1.4, 9));
}

export const vinetas: Record<string, () => string> = {
  jiahu: vinetaJiahu, medhu: vinetaMedhu, hydromeli: vinetaHydromeli, kvasir: vinetaKvasir, balche: vinetaBalche, meliponas: vinetaMelipona,
};
