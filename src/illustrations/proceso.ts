// Láminas del capítulo V (del nectario a la botella), con el oficio de la hoja del Fig. 1:
// trazo fino con temblor, trama que sigue la forma, punteado y aguada muy tenue.
// Se dibujan con drawTimeline (data-trazo, data-trama, data-aparece) al entrar en el riel.
import { heveaLeafSVG } from './hevea-hoja';
import {
  smooth, jitter, hatchLines, stipple, mulberry32, f, quad, type Pt, type Rnd, type Perfil,
  silueta, interior, radioEn, tramaDeForma, arcosDeForma, elipse, sombraSuelo, filtroAguada, aguada, llamada, bordes, abeja,
} from './grabado';
import producto from '../content/producto.json';

const lamina = (body: string, label: string, defs = '', vb = '0 0 300 300'): string =>
  `<svg class="lamina-svg proceso-svg" viewBox="${vb}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

const rotulo = (x: number, y: number, t: string, ancla = 'start'): string =>
  `<text data-aparece class="gr-texto" x="${x}" y="${y}" text-anchor="${ancla}" style="font-size:17px">${t}</text>`;

/** 1 · Néctar extrafloral: aumento del ápice del pecíolo (la misma hoja de la portada). */
export function laminaNectar(label: string): string {
  // El aumento engrosaría el trazo: se adelgaza para que siga leyéndose como grabado fino,
  // y la aguada verde conserva su opacidad tenue (data-aparece respeta la opacidad propia).
  const finos = '<style>.pr-zoom .g-contorno{stroke-width:.95}.pr-zoom .g-linea{stroke-width:.7}.pr-zoom .g-nervio{stroke-width:.85}.pr-zoom .g-vena{stroke-width:.45}.pr-zoom .g-trama{stroke-width:.32}.pr-zoom .g-punteado{stroke-width:.5}</style>';
  return heveaLeafSVG({ idPrefix: 'pr-nect', callout: false, label })
    .replace('viewBox="0 0 600 900"', 'viewBox="196 322 208 208"')
    .replace('class="lamina-svg"', 'class="lamina-svg proceso-svg pr-zoom"')
    .replace(/<path data-aparece d="([^"]+)" fill="var\(--hoja-nueva\)" opacity=".3"/g, '<path data-aparece d="$1" fill="var(--hoja-nueva)" opacity=".28"')
    .replace('<defs>', `${finos}<defs>`);
}

/** Hexágono irregular (celda de panal). */
function hex(cx: number, cy: number, r: number, rnd: Rnd, temblor = 0.5): Pt[] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return [cx + r * Math.cos(a) + (rnd() - 0.5) * temblor, cy + r * Math.sin(a) + (rnd() - 0.5) * temblor] as Pt;
  });
}
const poligono = (pts: Pt[]): string => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';

/** 2 · Miel: panal con celdas operculadas, celdas con miel y celdas vacías; una abeja encima. */
export function laminaPanal(label: string): string {
  const rnd = mulberry32(6);
  const r = 22, w = Math.sqrt(3) * r;
  let defs = filtroAguada('pr-panal-a', 26, 7) + filtroAguada('pr-abeja-a', 5, 1.4, 9);
  let paredes = '', interiores = '', opercTrama = '', mielTrama = '', vaciasTrama = '', aguadas = '';
  let k = 0;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      const cx = 30 + col * w + (row % 2) * (w / 2);
      const cy = 60 + row * r * 1.5;
      if (Math.hypot((cx - 150) * 0.9, cy - 160) > 122) continue;
      const ext = hex(cx, cy, r, rnd), int = hex(cx, cy, r * 0.8, rnd, 0.3);
      paredes += poligono(ext);
      interiores += poligono(int);
      const id = `pr-cel${k++}`;
      defs += `<clipPath id="${id}"><path d="${poligono(int)}"/></clipPath>`;
      const t = rnd();
      if (t < 0.4) {
        // operculada: cera abombada, punteado y trama curva suave
        opercTrama += `<g clip-path="url(#${id})"><path d="${stipple(cx + 4, cy + 4, r * 0.7, 18, rnd, 0.4)}"/><path d="${hatchLines({ x: cx, y: cy - r, w: r, h: r * 2 }, 40 + rnd() * 20, 3.2, rnd)}" opacity=".6"/></g>`;
      } else if (t < 0.78) {
        // con miel: aguada ámbar y trama horizontal, brillo reservado arriba a la izquierda
        aguadas += `<path d="${poligono(int)}"/>`;
        mielTrama += `<g clip-path="url(#${id})"><path d="${hatchLines({ x: cx - r * 0.2, y: cy - r * 0.1 + rnd() * 6, w: r * 1.2, h: r * 1.1 }, 0, 2.6, rnd)}"/></g>`;
      } else {
        // vacía: se ve el fondo de la celda, sombra densa en una mitad
        vaciasTrama += `<g clip-path="url(#${id})"><path d="${hatchLines({ x: cx, y: cy - r, w: r, h: r * 2 }, 70, 2.4, rnd)}"/><path d="${hatchLines({ x: cx, y: cy - r, w: r, h: r * 2 }, -20, 2, rnd)}" opacity=".6"/></g>`;
      }
    }
  }
  let b = '';
  b += `<g data-aparece fill="var(--ambar)" opacity=".3" filter="url(#pr-panal-a)">${aguadas}</g>`;
  b += `<g data-trama class="gr-trama gr-trama--liquido" style="opacity:.55">${mielTrama}</g>`;
  b += `<g data-trama class="gr-punteado">${opercTrama.replace(/<path d="([^"]+)" opacity=".6"\/>/g, '<path class="gr-trama gr-trama--fina" d="$1"/>')}</g>`;
  b += `<g data-trama class="gr-trama">${vaciasTrama}</g>`;
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="${paredes}"/>`;
  b += `<path data-trazo class="gr-fina" d="${interiores}"/>`;
  // abeja posada en el borde
  b += `<g transform="translate(220 54) rotate(24) scale(.95)">${abeja('pr-abeja', rnd, 'pr-abeja-a')}</g>`;
  b += llamada([118, 140], [26, 286], ['celda operculada'], 'start', 18);
  return lamina(b, label, defs);
}

/** 3 · Mosto: hilo de miel que cae de un cucharón de madera a una vasija con agua. */
export function laminaMosto(label: string): string {
  const rnd = mulberry32(3);
  const p: Perfil = { cx: 150, caliz: 6, nivel: 154, pts: [[60, 128], [64, 142], [76, 172], [80, 206], [72, 240], [56, 262], [44, 272], [44, 276]] };
  const contorno = silueta(p, rnd, 0.4);
  let defs = `<clipPath id="pr-vas"><path d="${contorno}"/></clipPath><clipPath id="pr-agua"><path d="${interior(p)}"/></clipPath><clipPath id="pr-agua-n"><rect x="0" y="${p.nivel}" width="300" height="140"/></clipPath>`;
  defs += filtroAguada('pr-mosto-a', 10, 3);
  let b = '';
  const s = sombraSuelo('pr-mosto', 150, 278, 58, rnd, 12); defs += s.defs; b += s.body;
  // agua: trama horizontal fina; la miel baja en volutas con aguada ámbar
  const voluta = 'M150 154C138 176 168 192 150 214C134 234 162 246 154 268L144 268C152 248 126 236 142 214C158 194 130 176 146 154Z';
  b += `<g clip-path="url(#pr-agua)"><g clip-path="url(#pr-agua-n)">`;
  b += `<path data-trama class="gr-trama gr-trama--liquido" d="${hatchLines({ x: 70, y: 150, w: 160, h: 130 }, 0, 3.4, rnd, 0.6)}"/>`;
  b += aguada(voluta, 'pr-mosto-a', 'var(--ambar)', 0.4);
  b += `<path data-trazo class="gr-fina" d="M150 156C140 178 166 194 149 214C134 234 160 248 152 268"/>`;
  b += `</g></g>`;
  // vasija de barro: trama de forma, arcos y punteado
  let puntos = '';
  for (let i = 0; i < 160; i++) { const y = 130 + rnd() * 146; puntos += `M${f(150 + radioEn(p, y) * (0.4 + Math.pow(rnd(), 0.6) * 0.58))} ${f(y)}h.45`; }
  b += `<g data-trama clip-path="url(#pr-vas)"><path class="gr-trama" d="${tramaDeForma(p, 0.45, 0.97, 9, 130, 276, rnd)}"/><path class="gr-trama gr-trama--fina" d="${arcosDeForma(p, 176, 272, 8, rnd)}"/><path class="gr-punteado" d="${puntos}"/></g>`;
  b += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  b += elipse(150, 128, 60, rnd, 'gr-linea', 'gr-fina', 0.14);
  b += elipse(150, p.nivel, radioEn(p, p.nivel) - 3, rnd, 'gr-fina', 'gr-fina', 0.13);
  // cucharón de madera (dipper) con estrías y su hilo de miel
  const mango = bordes(quad([40, 26], [96, 36], [140, 52], 10), () => 3);
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(mango.a, rnd, 0.3))}"/><path data-trazo class="gr-linea" d="${smooth(jitter(mango.b, rnd, 0.3))}"/>`;
  const cabeza = 'M138 46c4-10 26-12 32-2c6 10-2 22-16 22c-12 0-20-10-16-20Z';
  defs += `<clipPath id="pr-cuch"><path d="${cabeza}"/></clipPath>`;
  b += `<g data-trama clip-path="url(#pr-cuch)"><path class="gr-trama" d="${hatchLines({ x: 136, y: 36, w: 40, h: 34 }, 75, 1.8, rnd)}"/></g>`;
  b += `<path data-trazo class="gr-linea" d="${cabeza}"/><path data-trazo class="gr-fina" d="M142 50q14 -4 26 2M141 57q14 -4 28 2"/>`;
  const hilo = 'M156 66C158 90 151 116 151 154L149 154C149 116 154 90 153 66Z';
  b += aguada(hilo, 'pr-mosto-a', 'var(--ambar)', 0.7);
  b += `<path data-trazo class="gr-fina" d="M155 66C157 92 150 118 150 154"/>`;
  b += llamada([176, 52], [236, 40], ['miel'], 'start', 18) + llamada([212, 200], [250, 186], ['agua'], 'start', 18);
  return lamina(b, label, defs);
}

/** 4 · Fermentación: levaduras gemando vistas al microscopio (campo circular). */
export function laminaLevadura(label: string): string {
  const rnd = mulberry32(44);
  const celulas: { x: number; y: number; r: number; a: number; yemas: number[] }[] = [
    { x: 128, y: 138, r: 42, a: -20, yemas: [40] },
    { x: 212, y: 98, r: 27, a: 30, yemas: [] },
    { x: 200, y: 206, r: 31, a: 10, yemas: [200, 300] },
    { x: 84, y: 226, r: 22, a: -40, yemas: [] },
    { x: 66, y: 112, r: 16, a: 60, yemas: [] },
  ];
  let defs = `<clipPath id="pr-campo"><circle cx="150" cy="150" r="128"/></clipPath>` + filtroAguada('pr-lev-a', 8, 2.4);
  let b = '';
  // campo del microscopio: aguada tenue y doble anillo
  b += aguada('M22 150a128 128 0 1 0 256 0a128 128 0 1 0 -256 0Z', 'pr-lev-a', 'var(--ambar-luz)', 0.06);
  let cuerpo = '';
  celulas.forEach((c, i) => {
    const ry = c.r * 0.82;
    const id = `pr-lev${i}`;
    defs += `<clipPath id="${id}"><ellipse cx="${c.x}" cy="${c.y}" rx="${c.r}" ry="${f(ry)}" transform="rotate(${c.a} ${c.x} ${c.y})"/></clipPath>`;
    cuerpo += `<g data-trama clip-path="url(#${id})"><path class="gr-trama" d="${hatchLines({ x: c.x + c.r * 0.15, y: c.y - c.r, w: c.r, h: c.r * 2 }, 64, 2.6, rnd)}"/><path class="gr-trama gr-trama--fina" d="${hatchLines({ x: c.x + c.r * 0.45, y: c.y - c.r, w: c.r, h: c.r * 2 }, -24, 3.2, rnd)}"/></g>`;
    cuerpo += `<g transform="rotate(${c.a} ${c.x} ${c.y})">`;
    cuerpo += `<ellipse data-trazo class="gr-linea" cx="${c.x}" cy="${c.y}" rx="${c.r}" ry="${f(ry)}"/>`;
    cuerpo += `<ellipse data-trazo class="gr-fina" cx="${f(c.x - c.r * 0.06)}" cy="${c.y}" rx="${f(c.r * 0.88)}" ry="${f(ry * 0.86)}"/>`;
    cuerpo += `<path data-trama class="gr-punteado" d="${stipple(c.x - c.r * 0.2, c.y + 2, c.r * 0.55, Math.round(c.r * 1.6), rnd, 0.45)}"/>`;
    cuerpo += `<circle data-trazo class="gr-fina" cx="${f(c.x + c.r * 0.32)}" cy="${f(c.y - ry * 0.18)}" r="${f(c.r * 0.22)}"/>`;
    c.yemas.forEach((deg) => {
      const a = (deg * Math.PI) / 180;
      const bx = c.x + Math.cos(a) * (c.r * 1.22), by = c.y + Math.sin(a) * (ry + c.r * 0.18);
      cuerpo += `<ellipse data-trazo class="gr-linea gr-linea--fina" cx="${f(bx)}" cy="${f(by)}" rx="${f(c.r * 0.36)}" ry="${f(c.r * 0.3)}" transform="rotate(${deg} ${f(bx)} ${f(by)})"/>`;
      cuerpo += `<path data-trama class="gr-punteado" d="${stipple(bx, by, c.r * 0.18, 8, rnd, 0.4)}"/>`;
    });
    cuerpo += `</g>`;
  });
  b += `<g clip-path="url(#pr-campo)">${cuerpo}</g>`;
  b += `<circle data-trazo class="gr-contorno" cx="150" cy="150" r="128"/><circle data-trazo class="gr-fina" cx="150" cy="150" r="134"/>`;
  b += llamada([179, 150], [222, 40], ['yema'], 'start', 18);
  return lamina(b, label, defs, '0 0 300 300');
}

/** 5 · Maceración: uchuva en su cáliz, fresa, cerezas y canela en rama. */
export function laminaMaceracion(label: string): string {
  const rnd = mulberry32(55);
  let defs = filtroAguada('pr-mac-a', 7, 2);
  let b = '';
  // Uchuva: cáliz de papel abierto con nervios, el fruto asoma
  const caliz: Pt[] = [[80, 34], [58, 60], [46, 98], [58, 128], [80, 140], [102, 128], [114, 98], [102, 60]];
  const cz = smooth(caliz, true);
  defs += `<clipPath id="pr-uch"><path d="${cz}"/></clipPath>`;
  b += aguada(cz, 'pr-mac-a', 'var(--ambar-luz)', 0.18);
  b += `<g data-trama clip-path="url(#pr-uch)"><path class="gr-trama" d="${hatchLines({ x: 84, y: 30, w: 34, h: 114 }, 80, 2.2, rnd)}"/></g>`;
  b += aguada('M64 106a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z', 'pr-mac-a', 'var(--ambar)', 0.4);
  b += `<circle data-trazo class="gr-linea gr-linea--fina" cx="80" cy="106" r="16"/>`;
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(caliz, rnd, 0.5), true)}"/>`;
  b += `<path data-trazo class="gr-fina" d="M80 34C70 66 68 104 80 140M80 34C92 66 94 104 80 140M80 34C60 72 52 106 60 128M80 34C100 72 108 106 100 128"/>`;
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="M80 34C80 24 84 16 92 10"/>`;
  b += rotulo(80, 166, 'uchuva', 'middle');
  // Fresa: aquenios hundidos, sombra tramada, aguada lacre tenue
  const fresa: Pt[] = [[210, 50], [234, 56], [246, 82], [238, 114], [216, 144], [198, 126], [186, 94], [190, 62]];
  const fz = smooth(fresa, true);
  defs += `<clipPath id="pr-fre"><path d="${fz}"/></clipPath>`;
  b += aguada(fz, 'pr-mac-a', 'var(--lacre)', 0.22);
  b += `<g data-trama clip-path="url(#pr-fre)"><path class="gr-trama" d="${hatchLines({ x: 214, y: 50, w: 40, h: 100 }, 70, 2, rnd)}"/><path class="gr-trama gr-trama--fina" d="${hatchLines({ x: 226, y: 70, w: 30, h: 80 }, -20, 2.4, rnd)}"/></g>`;
  let aquenios = '';
  for (let y = 70; y < 136; y += 9) for (let x = 192 + ((y / 9) % 2) * 5; x < 244; x += 10) {
    if (Math.abs(x - 216) > 30 - (y - 60) * 0.3) continue;
    aquenios += `M${f(x)} ${f(y)}c1.4 0 2 1.6 1.2 3c-.6 1-2 1-2.4 0c-.4-1.4 .2-3 1.2-3Z`;
  }
  b += `<path data-trama class="gr-linea gr-linea--fina" d="${aquenios}" style="stroke-width:.6"/>`;
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(fresa, rnd, 0.5), true)}"/>`;
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="M192 58c6-14 14-12 18-4c4-10 14-12 20 0c8-6 16 0 14 8M214 50c0-10 2-18 8-26"/>`;
  b += rotulo(216, 166, 'fresa', 'middle');
  // Cerezas: esferas con trama cruzada y brillo reservado
  b += `<path data-trazo class="gr-linea gr-linea--fina" d="M64 254C70 220 84 198 110 186M108 256C108 224 110 202 112 186"/>`;
  b += `<path data-trazo class="gr-fina" d="M112 186c10-10 24-12 36-6c-12 8-24 10-36 6Z"/>`;
  [[62, 258, 15], [108, 262, 16]].forEach(([x, y, r], i) => {
    const d = `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
    defs += `<clipPath id="pr-cer${i}"><path d="${d}"/></clipPath>`;
    b += aguada(d, 'pr-mac-a', 'var(--lacre)', 0.35);
    b += `<g data-trama clip-path="url(#pr-cer${i})"><path class="gr-trama" d="${hatchLines({ x: x - r * 0.3, y: y - r, w: r * 1.4, h: r * 2 }, 60, 1.7, rnd)}"/><path class="gr-trama" d="${hatchLines({ x: x, y: y - r * 0.2, w: r, h: r * 1.3 }, -30, 1.9, rnd)}"/></g>`;
    b += `<path data-trazo class="gr-linea" d="${d}"/><path data-trazo class="gr-fina" d="M${x - r * 0.55} ${y - r * 0.35}q3 -5 8 -6"/>`;
  });
  b += rotulo(158, 268, 'cereza', 'middle');
  // Canela: dos rollos de corteza (cañutos) con trama de forma y extremo en espiral
  [[196, 212, -16], [206, 242, -10]].forEach(([x, y, a], i) => {
    const L = 80, h = 8;
    const id = `pr-can${i}`;
    defs += `<clipPath id="${id}"><rect x="${x}" y="${y - h}" width="${L}" height="${h * 2}"/></clipPath>`;
    b += `<g transform="rotate(${a} ${x} ${y})">`;
    b += aguada(`M${x} ${y - h}H${x + L}V${y + h}H${x}Z`, 'pr-mac-a', 'var(--ambar-profundo)', 0.25);
    b += `<g data-trama clip-path="url(#${id})"><path class="gr-trama" d="${hatchLines({ x, y: y + 1, w: L, h }, 2, 1.6, rnd)}"/><path class="gr-trama gr-trama--fina" d="${hatchLines({ x, y: y - h, w: L, h: h * 2 }, 84, 6, rnd)}"/></g>`;
    b += `<path data-trazo class="gr-linea" d="${smooth(jitter([[x, y - h], [x + L * 0.5, y - h - 0.6], [x + L, y - h]], rnd, 0.3))}M${x} ${y + h}L${x + L} ${y + h}"/>`;
    b += `<path data-trazo class="gr-linea gr-linea--fina" d="M${x + L} ${y - h}c6 0 9 4 9 ${h}s-3 ${h} -9 ${h}c-4 0 -6 -3 -6 -6s2 -5 5 -5"/>`;
    b += `<ellipse data-trazo class="gr-fina" cx="${x}" cy="${y}" rx="3.4" ry="${h}"/>`;
    b += `</g>`;
  });
  b += rotulo(240, 284, 'canela', 'middle');
  return lamina(b, label, defs);
}

/** 6 · Reposo y botella: la botella grabada (proporciones estimadas de las fotos). */
export function laminaBotella(label: string): string {
  const rnd = mulberry32(750);
  const b0 = producto.botella;
  const H = 262, base = 284;
  const D = H / (b0.alturaMm / b0.diametroMm);
  const cx = 130, R = D / 2, rc = R * 0.34;
  const hombro = base - H * 0.62, cuello = base - H * 0.86, boca = base - H;
  const p: Perfil = {
    cx, caliz: 7, nivel: hombro - 10,
    pts: [[rc + 1.5, boca + 2], [rc, cuello], [rc + 1, hombro - 34], [R * 0.8, hombro - 8], [R, hombro + 14], [R, base - 30], [R, base - 6], [R - 6, base]],
  };
  const contorno = silueta(p, rnd, 0.3);
  let defs = `<clipPath id="pr-bot"><path d="${contorno}"/></clipPath><clipPath id="pr-bot-liq"><rect x="0" y="${p.nivel}" width="300" height="300"/></clipPath>`;
  defs += filtroAguada('pr-bot-a', 10, 2.8);
  let s = '';
  const sh = sombraSuelo('pr-bot', cx, base, R * 1.3, rnd, 16); defs += sh.defs; s += sh.body;
  // líquido ámbar algo turbio: aguada + trama horizontal y velo punteado
  s += `<g clip-path="url(#pr-bot)"><g clip-path="url(#pr-bot-liq)">`;
  s += `<rect data-aparece x="${f(cx - R)}" y="${f(p.nivel)}" width="${f(D)}" height="${f(base - p.nivel)}" fill="var(--ambar)" opacity=".42" filter="url(#pr-bot-a)"/>`;
  s += `<path data-trama class="gr-trama gr-trama--liquido" d="${hatchLines({ x: cx - R, y: p.nivel, w: D, h: base - p.nivel }, 0, 3, rnd, 0.5)}"/>`;
  s += `<path data-trama class="gr-punteado" style="opacity:.35" d="${stipple(cx, (p.nivel + base) / 2, R * 0.9, 50, rnd, 0.4)}"/>`;
  s += `</g>`;
  // vidrio: trama de forma en el filo derecho, brillo reservado a la izquierda
  s += `<path data-trama class="gr-trama" d="${tramaDeForma(p, 0.55, 0.97, 7, boca + 4, base - 4, rnd)}"/>`;
  s += `<path data-trama class="gr-trama gr-trama--fina" d="${tramaDeForma(p, -0.97, -0.88, 2, hombro, base - 8, rnd, 1)}"/>`;
  s += `</g>`;
  s += `<path data-trazo class="gr-fina" d="${smooth(jitter([[cx - R * 0.62, hombro + 14], [cx - R * 0.66, (hombro + base) / 2], [cx - R * 0.6, base - 16]], rnd, 0.3))}"/>`;
  s += `<path data-trazo class="gr-contorno" d="${contorno}"/>`;
  s += elipse(cx, p.nivel, radioEn(p, p.nivel) - 2, rnd, 'gr-fina', 'gr-fina', 0.12);
  // etiqueta: papel con filete y el wordmark sugerido
  const lbBase = base - (b0.etiquetaMm.baseDesdeFondo / b0.alturaMm) * H;
  const lbH = (b0.etiquetaMm.alto / b0.alturaMm) * H;
  s += `<path data-aparece d="M${f(cx - R + 1)} ${f(lbBase - lbH)}h${f(D - 2)}v${f(lbH)}h${f(-(D - 2))}Z" fill="var(--papel-salvia)" opacity=".95"/>`;
  s += `<path data-trazo class="gr-linea gr-linea--fina" d="M${f(cx - R + 1)} ${f(lbBase - lbH)}h${f(D - 2)}v${f(lbH)}h${f(-(D - 2))}Z"/>`;
  s += `<path data-trazo class="gr-fina" d="M${f(cx - R + 4)} ${f(lbBase - lbH + 3)}h${f(D - 8)}v${f(lbH - 6)}h${f(-(D - 8))}Z"/>`;
  s += `<text data-aparece x="${cx}" y="${f(lbBase - lbH * 0.62)}" text-anchor="middle" style="font-family:'Blosta Script',cursive;font-size:15px;fill:var(--tinta)">Berkana</text>`;
  s += `<path data-trazo class="gr-fina" d="M${f(cx - R * 0.6)} ${f(lbBase - lbH * 0.46)}h${f(R * 1.2)}M${f(cx - R * 0.5)} ${f(lbBase - lbH * 0.38)}h${f(R)}"/>`;
  // cápsula termoencogible negra: trama cruzada densa (no relleno plano), cuadrito y tope dorados
  const capH = H * 0.13;
  defs += `<clipPath id="pr-cap"><path d="M${f(cx - rc - 2.5)} ${f(boca)}H${f(cx + rc + 2.5)}V${f(boca + capH)}H${f(cx - rc - 2.5)}Z"/></clipPath>`;
  s += `<g data-trama clip-path="url(#pr-cap)" class="gr-trama" style="opacity:.95"><path d="${hatchLines({ x: cx - rc - 3, y: boca, w: rc * 2 + 6, h: capH }, 70, 1.1, rnd)}"/><path d="${hatchLines({ x: cx - rc - 3, y: boca, w: rc * 2 + 6, h: capH }, -20, 1.3, rnd)}"/></g>`;
  s += `<path data-trazo class="gr-linea" d="M${f(cx - rc - 2.5)} ${f(boca)}H${f(cx + rc + 2.5)}V${f(boca + capH)}H${f(cx - rc - 2.5)}Z"/>`;
  s += `<path data-aparece d="M${f(cx - 4)} ${f(boca + capH * 0.42)}h8v8h-8Z" fill="var(--oro-viejo)" opacity=".9"/>`;
  s += `<path data-trazo class="gr-fina" d="M${f(cx - 4)} ${f(boca + capH * 0.42)}h8v8h-8Z"/>`;
  s += `<path data-aparece d="M${f(cx - rc - 2.5)} ${f(boca - 3)}h${f(rc * 2 + 5)}v4h${f(-(rc * 2 + 5))}Z" fill="var(--oro-viejo)" opacity=".9"/>`;
  s += llamada([cx + rc + 3, boca + capH * 0.5], [cx + 64, boca + 6], ['cápsula'], 'start', 18);
  s += llamada([cx + R - 4, lbBase - lbH * 0.5], [cx + 70, lbBase - lbH * 0.62], ['etiqueta', 'con el lote'], 'start', 18);
  s += llamada([cx + R - 6, base - 34], [cx + 70, base - 50], [`${producto.volumenMl} ml`, `${String(producto.abv).replace('.', ',')} % vol.`], 'start', 18);
  return lamina(s, label, defs);
}
