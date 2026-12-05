// Motor de scroll: Lenis (suave) sincronizado con el ticker de GSAP y ScrollTrigger.
// El scroll nativo sigue siendo el único input (teclado, rueda y táctil funcionan igual).
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
/** Velocidad suavizada del scroll (px/frame aprox.), usada por marquesinas y parallax. */
export const scrollState = { velocity: 0, direction: 1 as 1 | -1 };

export function initScroll(): Lenis | null {
  if (!motion.reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, touchMultiplier: 1.4, autoRaf: false });
    lenis.on('scroll', (l: Lenis) => {
      scrollState.velocity = l.velocity;
      if (l.direction) scrollState.direction = l.direction > 0 ? 1 : -1;
      ScrollTrigger.update();
    });
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    let last = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      scrollState.velocity = y - last;
      scrollState.direction = y >= last ? 1 : -1;
      last = y;
    }, { passive: true });
  }
  // Decaimiento de la velocidad cuando el scroll se detiene
  gsap.ticker.add(() => { if (!lenis) scrollState.velocity *= 0.9; });
  return lenis;
}

export function scrollTo(target: string | HTMLElement, immediate = false): void {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { immediate, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: immediate || motion.reduced ? 'auto' : 'smooth' });
}

export function stopScroll(): void { lenis?.stop(); }
export function startScroll(): void { lenis?.start(); }
export { ScrollTrigger, gsap };
