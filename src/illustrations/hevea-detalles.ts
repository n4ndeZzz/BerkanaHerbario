// Dibujos de detalle para la lupa del capítulo IV (tinta sobre papel marfil).
// Hoja y nectarios reutilizan la lámina de la portada: la lupa es literalmente un aumento.
import { heveaLeafSVG } from './hevea-hoja';
import { smooth, jitter, quad, stipple, hatchLines, mulberry32, f, type Pt } from './engrave';
import mapa from '../assets/mapa-neotropico.json';

const estilo = `<style>
  .d-l{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.1}
  .d-c{fill:none;stroke:var(--tinta);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.5}
  .d-t{fill:none;stroke:var(--tinta);stroke-width:.55;opacity:.6}
  .d-p{fill:none;stroke:var(--tinta);stroke-width:1;stroke-linecap:round}
  .d-txt{font-family:'Aileron',sans-serif;font-style:italic;font-size:19px;fill:var(--tinta)}
  .d-ambar{fill:var(--ambar);stroke:var(--tinta);stroke-width:.8}
  .d-latex{fill:var(--latex);stroke:var(--tinta);stroke-width:.8}
  .d-lacre{fill:none;stroke:var(--lacre);stroke-width:1}
</style>`;

const svg = (body: string, defs = '', vb = '0 0 200 200'): string =>
  `<svg class="lupa-svg" viewBox="${vb}" aria-hidden="true" focusable="false"><defs>${defs}</defs>${estilo}${body}</svg>`;

function campana(x: number, y: number, r: number, h: number): string {
  // flor acampanada vista de lado: cinco lóbulos agudos
  const pts: Pt[] = [[x - r * 0.35, y + h]];
  pts.push([x - r * 0.75, y + h * 0.45], [x - r, y], [x - r * 0.55, y + h * 0.18], [x - r * 0.2, y - h * 0.08], [x + r * 0.2, y + h * 0.16], [x + r * 0.55, y - h * 0.06], [x + r * 0.78, y + h * 0.2], [x + r, y - h * 0.02], [x + r * 0.72, y + h * 0.5], [x + r * 0.35, y + h]);
  return smooth(pts, true);
}

const detalles: Record<string, () => string> = {
  hoja: () => heveaLeafSVG({ idPrefix: 'lupa-hoja', callout: false, label: '' }).replace('viewBox="0 0 600 900"', 'viewBox="20 60 560 820"').replace('role="img" aria-label=""', 'aria-hidden="true"'),

  // el aumento engrosaría el trazo: se adelgaza para que siga leyéndose como grabado fino
  nectarios: () => heveaLeafSVG({ idPrefix: 'lupa-nect', callout: false, label: '' })
    .replace('viewBox="0 0 600 900"', 'viewBox="226 378 148 148"')
    .replace('role="img" aria-label=""', 'aria-hidden="true"').replace('class="lamina-svg"', 'class="lamina-svg lupa-zoom"')
    .replace(/<path data-aparece d="([^"]+)" fill="var\(--hoja-nueva\)" opacity=".3"/g, '<path d="$1" fill="var(--hoja-nueva)" opacity=".28"')
    .replace('<defs>', '<style>.lupa-zoom .g-contorno{stroke-width:.7}.lupa-zoom .g-linea{stroke-width:.5}.lupa-zoom .g-nervio{stroke-width:.6}.lupa-zoom .g-vena{stroke-width:.35}.lupa-zoom .g-trama{stroke-width:.25}.lupa-zoom .g-punteado{stroke-width:.4}</style><defs>'),

  flores: () => {
    const rnd = mulberry32(7);
    let b = '';
    // masculina: pequeña, acampanada, sobre pedicelo
    b += `<path class="d-l" d="M62 182C62 160 60 140 62 118"/>`;
    b += `<path class="d-c" d="${campana(62, 96, 22, 26)}"/>`;
    b += `<path class="d-t" d="${hatchLines({ x: 62, y: 90, w: 24, h: 34 }, 70, 3, rnd)}" clip-path="url(#fl-m)"/>`;
    b += `<text class="d-txt" x="48" y="62">♂</text>`;
    // femenina: mayor, con el ovario en la base
    b += `<path class="d-l" d="M140 186C140 168 141 154 140 140"/>`;
    b += `<ellipse class="d-c" cx="140" cy="130" rx="11" ry="12"/>`;
    b += `<path class="d-p" d="${stipple(140, 130, 9, 30, rnd, 0.6)}"/>`;
    b += `<path class="d-c" d="${campana(140, 86, 30, 36)}"/>`;
    b += `<path class="d-t" d="${hatchLines({ x: 140, y: 78, w: 32, h: 48 }, 70, 3, rnd)}" clip-path="url(#fl-f)"/>`;
    b += `<text class="d-txt" x="160" y="44">♀</text>`;
    const defs = `<clipPath id="fl-m"><path d="${campana(62, 96, 22, 26)}"/></clipPath><clipPath id="fl-f"><path d="${campana(140, 86, 30, 36)}"/></clipPath>`;
    return svg(b, defs);
  },

  fruto: () => {
    const rnd = mulberry32(33);
    const C: Pt = [86, 108];
    const cap: Pt[] = [];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r = 54 * (0.82 + 0.18 * Math.cos(3 * a));
      cap.push([C[0] + Math.sin(a) * r, C[1] - Math.cos(a) * r]);
    }
    let b = `<path class="d-c" d="${smooth(cap, true)}"/>`;
    // tres valvas separadas por suturas; una semilla en cada lóculo
    for (let k = 0; k < 3; k++) {
      const a = Math.PI / 3 + (k * 2 * Math.PI) / 3;
      b += `<path class="d-l" d="M${C[0]} ${C[1]}L${f(C[0] + Math.sin(a) * 44)} ${f(C[1] - Math.cos(a) * 44)}"/>`;
      const s = (k * 2 * Math.PI) / 3;
      const sx = C[0] + Math.sin(s) * 24, sy = C[1] - Math.cos(s) * 24;
      b += `<ellipse class="d-l" cx="${f(sx)}" cy="${f(sy)}" rx="13" ry="10" transform="rotate(${f((s * 180) / Math.PI)} ${f(sx)} ${f(sy)})"/>`;
    }
    b += `<path class="d-t" clip-path="url(#fr-c)" d="${hatchLines({ x: 30, y: 52, w: 112, h: 112 }, 60, 3.2, rnd)}"/>`;
    // semilla que sale despedida, moteada
    b += `<path class="d-l" stroke-dasharray="2 5" d="M140 92Q165 52 178 70"/>`;
    b += `<g transform="translate(178 84) rotate(20)"><ellipse rx="15" ry="11" fill="color-mix(in srgb,var(--ambar-profundo) 22%,transparent)" class="d-c"/><path class="d-p" d="M-7 -3h3M2 3h3M-3 5h2M5 -5h2M-9 3h2"/></g>`;
    b += `<path class="d-l" d="M146 118l12 4M144 132l10 9M150 104l14 -2"/>`;
    b += `<text class="d-txt" x="100" y="174" text-anchor="middle">≈ 15 m</text>`;
    return svg(b, `<clipPath id="fr-c"><path d="${smooth(cap, true)}"/></clipPath>`);
  },

  corteza: () => {
    const rnd = mulberry32(12);
    let b = '';
    // bloque de corteza en corte: capa externa, capas laticíferas oblicuas, cámbium y leño
    b += `<path class="d-c" d="M24 40L176 40L176 170L24 170Z"/>`;
    b += `<path class="d-l" d="M24 62C70 58 130 66 176 60"/>`;
    b += `<path class="d-t" d="${hatchLines({ x: 24, y: 40, w: 152, h: 20 }, 85, 2.4, rnd)}" clip-path="url(#co-ext)"/>`;
    // vasos laticíferos: filas inclinadas, como en la sangría
    for (let k = 0; k < 6; k++) {
      const y0 = 76 + k * 13;
      b += `<path class="d-l" d="${smooth(jitter(quad([30, y0 + 10], [100, y0 + 2], [170, y0 - 8], 8), rnd, 0.5))}"/>`;
    }
    b += `<path class="d-l" d="M24 156C70 152 130 158 176 154"/>`;
    b += `<path class="d-t" d="${hatchLines({ x: 24, y: 156, w: 152, h: 14 }, 0, 2.6, rnd)}" clip-path="url(#co-len)"/>`;
    // corte de sangría con látex
    b += `<path class="d-c" d="M60 40L96 120"/>`;
    b += `<path class="d-latex" d="M93 120c4 6 6 10 6 13a6 6 0 0 1-12 0c0-3 2-7 6-13Z"/>`;
    b += `<path d="M62 46L95 116" stroke="var(--tinta)" stroke-width=".6" stroke-linecap="round"/>`;
    b += `<text class="d-txt" x="100" y="34" text-anchor="middle" style="font-size:16px">laticíferos</text>`;
    const defs = `<clipPath id="co-ext"><path d="M24 40H176V60C130 66 70 58 24 62Z"/></clipPath><clipPath id="co-len"><path d="M24 156C70 152 130 158 176 154V170H24Z"/></clipPath>`;
    return svg(b, defs);
  },

  origen: () => {
    const [ax, ay] = mapa.amazonia, [ox, oy] = mapa.orinoquia, [sx, sy] = mapa.santarem, [tx, ty] = mapa.tarazaPunto;
    let b = `<path d="${mapa.land}" fill="none" stroke="var(--tinta)" stroke-width=".9" stroke-linejoin="round"/>`;
    b += `<path d="${mapa.fronteras}" fill="none" stroke="var(--tinta)" stroke-width=".6" stroke-dasharray="2 3" opacity=".6"/>`;
    // área nativa aproximada (tierras bajas de la Amazonía y la Orinoquía)
    const area = `<ellipse cx="${ax}" cy="${ay}" rx="74" ry="44"/><ellipse cx="${ox}" cy="${oy}" rx="34" ry="20"/>`;
    b += `<g clip-path="url(#or-tierra)"><g fill="var(--hoja-nueva)" opacity=".22">${area}</g><g clip-path="url(#or-area)"><path class="d-t" d="${hatchLines({ x: 240, y: 190, w: 280, h: 280 }, 45, 3.4, mulberry32(5))}"/></g></g>`;
    b += `<circle cx="${tx}" cy="${ty}" r="5" fill="none" stroke="var(--lacre)" stroke-width="1"/><circle cx="${tx}" cy="${ty}" r="1.8" fill="var(--lacre)"/>`;
    b += `<text class="d-txt" x="${tx + 9}" y="${ty + 22}" style="font-size:20px">Tarazá</text>`;
    b += `<circle cx="${sx}" cy="${sy}" r="3" fill="none" stroke="var(--tinta)" stroke-width="1.4"/>`;
    b += `<path class="d-lacre" stroke-dasharray="4 4" d="M${sx + 4} ${sy - 4}C${sx + 50} ${sy - 80} ${sx + 90} ${sy - 120} ${sx + 130} ${sy - 140}" marker-end="url(#or-flecha)"/>`;
    const defs = `<clipPath id="or-tierra"><path d="${mapa.land}"/></clipPath><clipPath id="or-area">${area}</clipPath><marker id="or-flecha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10" fill="none" stroke="var(--lacre)" stroke-width="1.6"/></marker>`;
    return svg(b, defs, '240 190 280 280');
  },
};

export function detalleSVG(id: string): string {
  return detalles[id]?.() ?? '';
}
