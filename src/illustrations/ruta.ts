// Lámina del capítulo X: esquema grabado del valle de Aburrá (sin escala).
// El río Medellín corre de sur a norte y gira al nordeste hacia Barbosa; las laderas se dibujan
// con normales de pendiente (hachures), como en las cartas topográficas antiguas.
import { smooth, jitter, hatchLines, mulberry32, f, type Pt } from './engrave';
import { filtroAguada, aguada, llamada } from './grabado';

/** Muestreo por longitud de arco con normales suavizadas (media móvil), para que las hachures
 *  giren con el cauce sin escalones ni cruces en las curvas. */
function muestrear(pts: Pt[], n: number, ventana = 0.08): { p: Pt; nx: number; ny: number }[] {
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acum[acum.length - 1];
  const crudo = Array.from({ length: n }, (_, i) => {
    const d = (i / (n - 1)) * total;
    let k = 0;
    while (k < pts.length - 2 && acum[k + 1] < d) k++;
    const u = (d - acum[k]) / (acum[k + 1] - acum[k] || 1);
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { p: [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] as Pt, nx: -(y1 - y0) / L, ny: (x1 - x0) / L };
  });
  const w = Math.max(1, Math.round(n * ventana));
  return crudo.map((c, i) => {
    let sx = 0, sy = 0;
    for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { sx += crudo[j].nx; sy += crudo[j].ny; }
    const L = Math.hypot(sx, sy) || 1;
    return { p: c.p, nx: sx / L, ny: sy / L };
  });
}

export function laminaRuta(label: string, nombres = { distribuidor: '1030 Café', origen: 'donde nace|Berkana' }): string {
  const rnd = mulberry32(1030);
  // cauce: de Medellín (abajo) al norte por Bello y Copacabana; gira al nordeste por Girardota hasta Barbosa
  const rio: Pt[] = [[118, 452], [126, 410], [116, 372], [128, 330], [138, 292], [150, 254], [176, 222], [206, 196], [232, 162], [258, 126], [286, 96]];
  const pueblos: { n: string; i: number; lado: 1 | -1; destacado?: 'dist' | 'origen' }[] = [
    { n: 'Medellín', i: 0, lado: 1 },
    { n: 'Bello', i: 2, lado: -1, destacado: 'dist' },
    { n: 'Copacabana', i: 4, lado: 1 },
    { n: 'Girardota', i: 6, lado: -1 },
    { n: 'Barbosa', i: 9, lado: 1, destacado: 'origen' },
  ];
  let defs = filtroAguada('ru-a', 14, 3.6);
  let b = '';

  // aguada del fondo del valle
  const fondoIzq = rio.map(([x, y]) => [x - 34, y] as Pt), fondoDer = rio.map(([x, y]) => [x + 34, y] as Pt).reverse();
  b += aguada(smooth([...fondoIzq, ...fondoDer], true), 'ru-a', 'var(--hoja-nueva)', 0.16);

  // laderas: hachures perpendiculares al valle, más largas y densas lejos del río
  const despejes: [number, number, number, number][] = [[24, 236, 112, 44], [174, 30, 186, 62], [196, 104, 164, 74], [20, 330, 70, 20], [10, 410, 110, 24], [118, 150, 62, 20], [130, 220, 100, 20], [20, 44, 50, 70]];
  let hach = '';
  for (const lado of [1, -1] as const) {
    const denso = muestrear(rio, 400).map((m) => m.p);
    const ultimos: (Pt | undefined)[] = [];
    for (const { p, nx, ny } of muestrear(rio, 130)) {
      for (let fila = 0; fila < 4; fila++) {
        // filas contiguas de normales: más cortas y finas hacia el fondo, más largas en la ladera alta
        const d0 = 34 + fila * 20 + rnd() * 2, largo = 11 + fila * 3 + rnd() * 2;
        const x0 = p[0] + nx * lado * d0, y0 = p[1] + ny * lado * d0;
        if (x0 < 8 || x0 > 352 || y0 < 40 || y0 > 470) continue;
        // en las curvas interiores las normales se cruzan: se descarta lo que queda cerca de otro tramo del río
        const x1 = x0 + nx * lado * largo, y1 = y0 + ny * lado * largo;
        if (denso.some(([rx, ry]) => Math.min(Math.hypot(rx - x0, ry - y0), Math.hypot(rx - x1, ry - y1)) < d0 * 0.9)) continue;
        // donde las normales convergen (lado cóncavo) se aclaran: separación mínima entre trazos vecinos
        const previo = ultimos[fila];
        if (previo && Math.hypot(previo[0] - x0, previo[1] - y0) < 2.8) continue;
        ultimos[fila] = [x0, y0];
        if (despejes.some(([ax, ay, aw, ah]) => x0 > ax && x0 < ax + aw && y0 > ay && y0 < ay + ah)) continue;
        const ox = (rnd() - 0.5) * 1.2;
        hach += `M${f(x0 + ox)} ${f(y0)}l${f(nx * lado * largo)} ${f(ny * lado * largo)}`;
      }
    }
  }
  b += `<path data-trama class="gr-trama gr-trama--fina" d="${hach}"/>`;
  // crestas: línea punteada de divisoria a cada lado
  for (const lado of [1, -1] as const) {
    const cresta = muestrear(rio, 18).map(({ p, nx, ny }) => [p[0] + nx * lado * 128, p[1] + ny * lado * 128] as Pt)
      .filter(([x, y]) => x > 6 && x < 354 && y > 36 && y < 472);
    if (cresta.length > 2) b += `<path data-trazo class="gr-fina" stroke-dasharray="1.5 4" d="${smooth(jitter(cresta, rnd, 1.5))}"/>`;
  }

  // río: dos orillas finas y trama de agua entre ellas
  const orilla = (dx: number): Pt[] => rio.map(([x, y], i) => [x + dx * (0.7 + i * 0.05), y] as Pt);
  const izq = orilla(-4), der = orilla(4);
  defs += `<clipPath id="ru-agua"><path d="${smooth([...izq, ...der.slice().reverse()], true)}"/></clipPath>`;
  b += `<path data-trama class="gr-trama gr-trama--liquido" clip-path="url(#ru-agua)" d="${hatchLines({ x: 80, y: 80, w: 240, h: 380 }, 10, 1.8, rnd)}"/>`;
  b += `<path data-trazo class="gr-linea" d="${smooth(jitter(izq, rnd, 0.6))}"/><path data-trazo class="gr-linea" d="${smooth(jitter(der, rnd, 0.6))}"/>`;
  // rótulo del río a lo largo del cauce
  defs += `<path id="ru-cauce" d="${smooth(rio.slice(2, 8).map(([x, y]) => [x + 12, y + 6] as Pt))}"/>`;
  b += `<text data-aparece class="gr-texto" style="font-size:11.5px;letter-spacing:.08em"><textPath href="#ru-cauce" startOffset="14%">río Medellín</textPath></text>`;

  // pueblos: círculo con punto; los destacados con anillo doble
  for (const pu of pueblos) {
    const [x, y] = rio[pu.i];
    const cx = x + pu.lado * 18, cy = y;
    if (pu.destacado) {
      b += `<circle data-trazo class="gr-linea" cx="${cx}" cy="${cy}" r="6.5"/><circle data-trazo class="gr-fina" cx="${cx}" cy="${cy}" r="10"/>`;
      b += `<circle data-aparece cx="${cx}" cy="${cy}" r="2.4" fill="${pu.destacado === 'origen' ? 'var(--ambar-profundo)' : 'var(--lacre)'}"/>`;
    } else {
      b += `<circle data-trazo class="gr-fina" cx="${cx}" cy="${cy}" r="3.6"/><circle data-aparece cx="${cx}" cy="${cy}" r="1.2" fill="var(--tinta)"/>`;
    }
    const tx = cx + pu.lado * (pu.destacado ? 16 : 9);
    b += `<text data-aparece class="gr-texto" x="${f(tx)}" y="${f(cy + 5)}" text-anchor="${pu.lado > 0 ? 'start' : 'end'}" style="font-size:${pu.destacado ? 16 : 13}px">${pu.n}</text>`;
  }
  // llamadas a los dos lugares de la historia
  const [bx, by] = rio[2], [ox, oy] = rio[9];
  b += llamada([bx - 24, by + 8], [24, by + 56], nombres.distribuidor.split('|'), 'start', 20);
  b += llamada([ox + 14, oy + 10], [250, oy + 70], nombres.origen.split('|'), 'start', 20);

  // rosa mínima y nota de escala
  b += `<g transform="translate(46 78)"><path data-trazo class="gr-fina" d="M0 -22L4 0L0 22L-4 0Z"/><path data-aparece d="M0 -22L4 0H0Z" fill="var(--tinta)"/><text data-aparece class="gr-texto" y="-27" text-anchor="middle" style="font-size:13px">N</text></g>`;

  return `<svg class="lamina-svg ruta-svg" viewBox="0 0 360 480" role="img" aria-label="${label}"><defs>${defs}</defs>${b}</svg>`;
}
