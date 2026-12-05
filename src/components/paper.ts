// Manchas, foxing y halos de café con semilla fija por pliego.
import { mulberry32, hashSeed } from '../core/random';

function blobPath(cx: number, cy: number, r: number, rnd: () => number, points = 14, wobble = 0.28): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (1 - wobble / 2 + rnd() * wobble);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  // Curva cerrada suave (Catmull-Rom → Bézier)
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points], p1 = pts[i], p2 = pts[(i + 1) % points], p3 = pts[(i + 2) % points];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
export { blobPath };

/** Genera un SVG de manchas para un pliego. `intensidad` 0–1. */
export function stainsSVG(seedKey: string, intensidad = 1, oscuro = false): string {
  const rnd = mulberry32(hashSeed(seedKey));
  const id = `m${hashSeed(seedKey).toString(36)}`;
  const tono = oscuro ? '0 0 0' : '120 78 30';
  let body = '';
  // Manchas grandes difusas (humedad)
  const nGrandes = Math.round(2 + rnd() * 2 * intensidad);
  for (let i = 0; i < nGrandes; i++) {
    const cx = rnd() * 1000, cy = rnd() * 1000, r = 60 + rnd() * 140;
    body += `<path d="${blobPath(cx, cy, r, rnd, 16, 0.5)}" fill="rgb(${tono} / ${(0.04 + rnd() * 0.05) * intensidad})" filter="url(#${id}-b)"/>`;
  }
  // Halo de café (anillo irregular)
  if (rnd() < 0.7 * intensidad + 0.2) {
    const cx = 80 + rnd() * 840, cy = 80 + rnd() * 840, r = 50 + rnd() * 50;
    body += `<path d="${blobPath(cx, cy, r, rnd, 22, 0.08)}" fill="none" stroke="rgb(${tono} / ${0.12 * intensidad})" stroke-width="${3 + rnd() * 4}" filter="url(#${id}-s)"/>`;
    body += `<path d="${blobPath(cx + 4, cy - 3, r * 0.97, rnd, 22, 0.1)}" fill="rgb(${tono} / ${0.03 * intensidad})"/>`;
  }
  // Foxing: puntos de óxido
  const nPuntos = Math.round(18 + rnd() * 26 * intensidad);
  for (let i = 0; i < nPuntos; i++) {
    const cx = rnd() * 1000, cy = rnd() * 1000, r = 1 + rnd() * rnd() * 7;
    body += `<path d="${blobPath(cx, cy, r, rnd, 8, 0.6)}" fill="rgb(${tono} / ${(0.08 + rnd() * 0.18) * intensidad})"/>`;
  }
  return `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <filter id="${id}-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="${id}-s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
    </defs>${body}</svg>`;
}

/** Inserta manchas en todos los `.pliego[data-manchas]`. */
export function applyStains(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('.pliego[data-manchas]').forEach((el) => {
    if (el.querySelector(':scope > .manchas')) return;
    const div = document.createElement('div');
    div.className = 'manchas';
    div.innerHTML = stainsSVG(el.id || el.dataset.manchas || 'pliego', Number(el.dataset.manchas) || 1, el.classList.contains('papel--selva'));
    el.prepend(div);
  });
}
