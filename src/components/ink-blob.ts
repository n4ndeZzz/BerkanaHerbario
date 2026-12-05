// Mancha de tinta orgánica con el monograma «B»; respira lentamente.
import { gsap } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { blobPath } from './paper';
import { mulberry32 } from '../core/random';

export function inkBlobSVG(): string {
  const d = blobPath(50, 50, 46, mulberry32(7), 12, 0.22);
  return `<svg class="mancha__forma" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/></svg>`;
}

/** Anima la forma interpolando entre contornos con el mismo número de nodos. */
export function animateInkBlob(el: Element): void {
  const path = el.querySelector<SVGPathElement>('.mancha__forma path');
  if (!path || motion.reduced) return;
  const shapes = [7, 19, 31, 43].map((s) => blobPath(50, 50, 46, mulberry32(s), 12, 0.22));
  const nums = shapes.map((d) => (d.match(/-?\d+\.?\d*/g) ?? []).map(Number));
  const tmpl = shapes[0].replace(/-?\d+\.?\d*/g, '§');
  const state = { t: 0 };
  gsap.to(state, {
    t: shapes.length,
    duration: 16,
    ease: 'none',
    repeat: -1,
    onUpdate: () => {
      const i = Math.floor(state.t) % shapes.length;
      const j = (i + 1) % shapes.length;
      const f = gsap.parseEase('sine.inOut')(state.t % 1);
      let k = 0;
      path.setAttribute('d', tmpl.replace(/§/g, () => { const v = nums[i][k] + (nums[j][k] - nums[i][k]) * f; k++; return v.toFixed(1); }));
    },
  });
}
