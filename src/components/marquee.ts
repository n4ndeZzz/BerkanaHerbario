// Marquesina inclinada: texto gigante que deriva; la velocidad y la dirección responden al scroll.
import { gsap, ScrollTrigger, scrollState } from '../core/scroll';
import { motion } from '../core/reduced-motion';

interface MarqueeOpts { items: string[]; highlight?: string; tilt?: number; className?: string; label?: string }

export function marqueeHTML({ items, highlight, tilt = -6, className = '', label }: MarqueeOpts): string {
  const group = items
    .map((t) => (t === '·' ? '<span class="sep">·</span>' : t === highlight ? `<span class="tachado">${t}</span>` : `<span>${t}</span>`))
    .join('');
  // 3 grupos para cubrir pantallas anchas; solo el primero es legible por lectores de pantalla
  return `<div class="marquesina ${className}" style="--inclinacion:${tilt}deg" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    <div class="marquesina__pista">
      <div class="marquesina__grupo">${group}</div>
      <div class="marquesina__grupo" aria-hidden="true">${group}</div>
      <div class="marquesina__grupo" aria-hidden="true">${group}</div>
    </div>
  </div>`;
}

export function initMarquee(root: HTMLElement, opts: { speed?: number; reverse?: boolean } = {}): void {
  const track = root.querySelector<HTMLElement>('.marquesina__pista');
  const group = root.querySelector<HTMLElement>('.marquesina__grupo');
  if (!track || !group) return;

  // Cinta de lacre que se pega al entrar en pantalla
  root.querySelectorAll<HTMLElement>('.tachado').forEach((t) => {
    if (motion.reduced) return;
    gsap.fromTo(t, { '--tachado-progreso': 0 }, {
      '--tachado-progreso': 1,
      duration: 0.9,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: root, start: 'top 85%', once: true },
      delay: 0.4,
    });
  });

  if (motion.reduced) return;
  const base = (opts.speed ?? 0.6) * (opts.reverse ? -1 : 1);
  let x = 0;
  let width = group.offsetWidth;
  const ro = new ResizeObserver(() => { width = group.offsetWidth; });
  ro.observe(group);
  let visible = true;
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
  const tilt = parseFloat(getComputedStyle(root).getPropertyValue('--inclinacion')) || -6;

  gsap.ticker.add((_t, dt) => {
    if (!visible || !width) return;
    const v = scrollState.velocity;
    const k = dt / 16.67;
    x -= (base * scrollState.direction + v * 0.35 * Math.sign(base)) * k;
    x = ((x % width) + width) % width - width; // envolver en [-width, 0)
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    root.style.rotate = `${(tilt + gsap.utils.clamp(-2, 2, v * 0.04)).toFixed(2)}deg`;
  });
}
