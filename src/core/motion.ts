// Utilidades de movimiento: split text propio, trazos que se dibujan, entradas por líneas.
import { gsap, ScrollTrigger } from './scroll';
import { motion } from './reduced-motion';

/**
 * Divide un elemento en líneas visuales (respetando <em>, <i>, etc.).
 * Cada línea queda como <span class="linea"><span>…</span></span>.
 */
export function splitLines(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === 'hecho') return [...el.querySelectorAll<HTMLElement>('.linea > span')];
  const original = el.innerHTML;
  el.dataset.original = original;
  // 1) Envolver cada palabra conservando el marcado en línea
  let pendingSpace = false; // el espacio puede quedar al final del nodo de texto anterior
  const wrapWords = (node: Node): void => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent ?? '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        let space = pendingSpace;
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); space = true; }
          else {
            const w = document.createElement('span');
            w.className = 'palabra';
            w.textContent = p;
            if (space) w.dataset.sp = '1';
            space = false;
            frag.append(w);
          }
        });
        pendingSpace = space;
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        wrapWords(child);
      }
    });
  };
  wrapWords(el);
  // 2) Agrupar palabras por su posición vertical
  const words = [...el.querySelectorAll<HTMLElement>('.palabra')];
  const lines: HTMLElement[][] = [];
  let lastTop = -Infinity;
  words.forEach((w) => {
    const top = Math.round(w.offsetTop);
    if (Math.abs(top - lastTop) > 4) { lines.push([]); lastTop = top; }
    lines[lines.length - 1].push(w);
  });
  // 3) Reconstruir: cada línea con el HTML de sus palabras (clonando ancestros en línea)
  const html = lines.map((ws) => {
    const inner = ws.map((w, wi) => {
      let out = w.textContent ?? '';
      let p = w.parentElement;
      while (p && p !== el) {
        const tag = p.tagName.toLowerCase();
        const cls = p.className ? ` class="${p.className}"` : '';
        out = `<${tag}${cls}>${out}</${tag}>`;
        p = p.parentElement;
      }
      return (wi > 0 && w.dataset.sp ? ' ' : '') + out;
    }).join('');
    return `<span class="linea"><span>${inner}</span></span>`;
  }).join('');
  el.innerHTML = html;
  el.dataset.split = 'hecho';
  el.setAttribute('aria-label', el.textContent ?? '');
  return [...el.querySelectorAll<HTMLElement>('.linea > span')];
}

/** Entrada de texto por líneas al entrar en pantalla. */
export function revealLines(el: HTMLElement, opts: { delay?: number; trigger?: Element; start?: string } = {}): gsap.core.Tween | null {
  if (motion.reduced) return null;
  const lines = splitLines(el);
  return gsap.from(lines, {
    yPercent: 110,
    rotate: 2,
    duration: 1.1,
    ease: 'expo.out',
    stagger: 0.09,
    delay: opts.delay ?? 0,
    scrollTrigger: { trigger: opts.trigger ?? el, start: opts.start ?? 'top 85%', once: true },
  });
}

/**
 * Prepara un SVG de grabado para dibujarse: cada trazo con pathLength=1.
 * Devuelve un timeline (pausado) que dibuja contornos y luego funde la trama.
 */
export function drawTimeline(svg: SVGSVGElement, opts: { duration?: number } = {}): gsap.core.Timeline {
  const strokes = [...svg.querySelectorAll<SVGGeometryElement>('[data-trazo]')];
  const hatch = [...svg.querySelectorAll<SVGElement>('[data-trama]')];
  const extras = [...svg.querySelectorAll<SVGElement>('[data-aparece]')];
  const tl = gsap.timeline({ paused: true });
  if (motion.reduced) return tl;
  strokes.forEach((p) => {
    p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1 1';
    p.style.strokeDashoffset = '1';
  });
  const d = opts.duration ?? 2.4;
  if (strokes.length) tl.to(strokes, { strokeDashoffset: 0, duration: d, ease: 'power2.inOut', stagger: { each: d / Math.max(strokes.length, 1) / 1.6 } });
  if (hatch.length) {
    gsap.set(hatch, { opacity: 0 });
    tl.to(hatch, { opacity: 1, duration: 1.2, ease: 'power1.out', stagger: 0.04 }, strokes.length ? `-=${d * 0.45}` : 0);
  }
  if (extras.length) {
    gsap.set(extras, { opacity: 0, scale: 0.6, transformOrigin: 'center', transformBox: 'fill-box' });
    // respeta la opacidad propia de cada pieza (las aguadas son tenues a propósito)
    tl.to(extras, { opacity: (_i: number, el: Element) => parseFloat(el.getAttribute('opacity') ?? '1'), scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.12 }, '-=0.6');
  }
  return tl;
}

/** Dibuja un SVG cuando entra en pantalla. */
export function drawOnEnter(svg: SVGSVGElement, opts: { duration?: number; start?: string } = {}): void {
  const tl = drawTimeline(svg, opts);
  if (motion.reduced) return;
  ScrollTrigger.create({ trigger: svg, start: opts.start ?? 'top 80%', once: true, onEnter: () => tl.play() });
}

/** Parallax vertical simple ligado al scroll. */
export function parallax(el: Element, amount = 80, trigger?: Element): void {
  if (motion.reduced) return;
  gsap.fromTo(el, { y: -amount / 2 }, {
    y: amount / 2,
    ease: 'none',
    scrollTrigger: { trigger: trigger ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
  });
}

/** Número romano (para contadores tipo «Fig.»). */
export function roman(n: number): string {
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}
