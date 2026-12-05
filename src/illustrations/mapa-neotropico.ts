// Lámina: mapa grabado del Neotrópico (Natural Earth 1:110m, dominio público).
// La costa se divide en trazos para que se dibuje masa por masa.
import mapa from '../assets/mapa-neotropico.json';
import { hatchLines, mulberry32 } from './engrave';

export function mapaNeotropicoSVG(label: string): string {
  const rnd = mulberry32(1923);
  const [W, H] = [600, 820];
  const id = 'mapa-neo';
  // Masas de tierra ordenadas de mayor a menor (continente primero, islas al final)
  const masas = mapa.land.split(/(?=M)/).filter((d) => d.length > 12).sort((a, b) => b.length - a.length);
  const [cx, cy] = mapa.colombiaCentro;
  const [tx, ty] = mapa.tarazaPunto;

  return `<svg class="lamina-svg mapa-neo" viewBox="${mapa.viewBox}" role="img" aria-label="${label}">
  <defs>
    <clipPath id="${id}-tierra"><path d="${mapa.land}"/></clipPath>
    <clipPath id="${id}-tropico"><rect x="0" y="${mapa.yCancer}" width="${W}" height="${H - mapa.yCancer}"/></clipPath>
    <clipPath id="${id}-col"><path d="${mapa.colombia}"/></clipPath>
  </defs>
  <style>
    .m-costa{fill:none;stroke:var(--tinta);stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
    .m-front{fill:none;stroke:var(--tinta);stroke-width:.6;stroke-dasharray:2 2.4;opacity:.7}
    .m-grat{fill:none;stroke:var(--tinta);stroke-width:.45;opacity:.28}
    .m-linea{fill:none;stroke:var(--tinta);stroke-width:.8;stroke-dasharray:7 4}
    .m-trama{fill:none;stroke:var(--tinta);stroke-width:.55;opacity:.5}
    .m-col-trama{fill:none;stroke:var(--lacre);stroke-width:.9}
    .m-col{fill:color-mix(in srgb, var(--lacre) 22%, transparent);stroke:var(--lacre);stroke-width:1.6}
    .m-texto{font-family:'Aileron',sans-serif;font-style:italic;font-size:13px;fill:var(--tinta)}
    .m-rotulo{font-family:'Aileron',sans-serif;font-weight:600;font-size:10px;letter-spacing:.2em;text-transform:uppercase;fill:var(--tinta)}
  </style>
  <path data-trama class="m-grat" d="${mapa.graticule}"/>
  <g data-trama clip-path="url(#${id}-tierra)"><path class="m-trama" clip-path="url(#${id}-tropico)" d="${hatchLines({ x: 0, y: 0, w: W, h: H }, -38, 4.2, rnd)}"/></g>
  ${masas.map((d) => `<path data-trazo class="m-costa" d="${d}"/>`).join('')}
  <path data-trama class="m-front" d="${mapa.fronteras}"/>
  <g data-mapa-lineas>
    <path class="m-linea" d="${mapa.cancer}"/><text class="m-texto" x="18" y="${mapa.yCancer - 6}">Trópico de Cáncer</text>
    <path class="m-linea" d="${mapa.ecuador}"/><text class="m-texto" x="18" y="${mapa.yEcuador - 6}">Ecuador</text>
    <path class="m-linea" d="${mapa.capricornio}"/><text class="m-texto" x="18" y="${mapa.yCapricornio - 6}">Trópico de Capricornio</text>
  </g>
  <g data-mapa-colombia>
    <path class="m-col" d="${mapa.colombia}"/>
    <path class="m-col-trama" clip-path="url(#${id}-col)" d="${hatchLines({ x: cx - 60, y: cy - 70, w: 120, h: 140 }, 40, 3.2, rnd)}"/>
    <text class="m-rotulo" x="${cx + 34}" y="${cy + 4}">Colombia</text>
  </g>
  <g data-mapa-taraza>
    <circle cx="${tx}" cy="${ty}" r="3.2" fill="var(--ambar)" stroke="var(--tinta)" stroke-width=".9"/>
    <circle cx="${tx}" cy="${ty}" r="9" fill="none" stroke="var(--ambar-profundo)" stroke-width=".8" stroke-dasharray="2 2"/>
    <path d="M${tx - 7} ${ty + 6} C ${tx - 30} ${ty + 30}, ${tx - 60} ${ty + 40}, ${tx - 84} ${ty + 42}" fill="none" stroke="var(--tinta)" stroke-width=".7"/>
    <text class="m-texto" x="${tx - 88}" y="${ty + 46}" text-anchor="end">Tarazá</text>
  </g>
  <text class="m-rotulo" x="${W - 24}" y="${H - 28}" text-anchor="end" data-trama>Neotrópico</text>
</svg>`;
}
