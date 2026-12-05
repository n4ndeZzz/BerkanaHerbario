// Capítulo I — Portada: wordmark gigante, marquesina inclinada con cinta,
// etiquetas de espécimen flotantes, hoja de Hevea que se dibuja e indicador «Descender».
import wordmark from '../assets/svg/wordmark.svg?raw';
import es from '../content/es.json';
import producto from '../content/producto.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { drawTimeline, splitLines } from '../core/motion';
import { marqueeHTML, initMarquee } from '../components/marquee';
import { specimenTag } from '../components/tag';
import { tape } from '../components/tape';
import { heveaLeafSVG } from '../illustrations/hevea-hoja';

const abv = (n: number): string => `${String(n).replace('.', ',')} %`;

export function renderPortada(): string {
  const c = es.portada;
  const [t1, t2, t3] = c.etiquetas;
  return `
  <section id="portada" class="capitulo portada pliego" data-manchas="1" aria-labelledby="portada-titulo">
    <div class="portada__escena">
      <figure class="portada__lamina">
        ${tape({ rot: -38, width: 110, height: 28, style: 'top:4%;left:-3%' })}
        ${tape({ rot: 34, width: 96, height: 26, style: 'top:30%;right:-6%' })}
        ${heveaLeafSVG({ idPrefix: 'portada-hoja' })}
        <figcaption class="pie portada__pie">${c.lamina}</figcaption>
      </figure>

      <div class="portada__cabeza">
        <p class="rotulo portada__rotulo">
          <span>${c.rotulo}</span><span aria-hidden="true">·</span><span>${producto.categoria} ${abv(producto.abv)}</span><span aria-hidden="true">·</span><span>${producto.volumenMl} ml</span>
        </p>
        <h1 id="portada-titulo" class="portada__wordmark" aria-label="${c.h1}">
          ${wordmark.replace(/role="img" aria-label="Berkana"/, 'aria-hidden="true" focusable="false"')}
        </h1>
        <p class="portada__sub">${c.subtitulo}</p>
      </div>

      ${specimenTag({ title: t1.titulo, detail: t1.detalle, rot: -6, cordel: 80, cordelRot: 24, className: 'portada__tag portada__tag--1' })}
      ${specimenTag({ title: t2.titulo, detail: t2.detalle, rot: 4, cordel: 64, cordelRot: -14, className: 'portada__tag portada__tag--2' })}
      ${specimenTag({ title: t3.titulo, detail: t3.detalle, rot: -3, cordel: 56, cordelRot: 10, className: 'portada__tag portada__tag--3' })}
    </div>

    <div class="portada__marquesina">
      ${marqueeHTML({ items: c.marquesina, highlight: c.marquesinaResaltada, tilt: -6, label: 'Hidromiel del Neotrópico · Semiseca · Barbosa, Antioquia' })}
    </div>

  </section>`;
}

/**
 * Intro de la portada. Se llama justo cuando el pliego del preloader empieza a levantarse:
 * los `from` fijan en el acto los estados iniciales (nada aparece «ya cargado») y la
 * animación arranca con un pequeño retraso, mientras la hoja sale.
 */
export function introPortada(): void {
  const root = document.getElementById('portada')!;
  const wm = root.querySelector<SVGSVGElement>('.portada__wordmark svg')!;
  const leaf = root.querySelector<SVGSVGElement>('.portada__lamina svg')!;
  const tags = root.querySelectorAll<HTMLElement>('.portada__tag');
  const marquee = root.querySelector<HTMLElement>('.marquesina')!;
  const draw = drawTimeline(leaf, { duration: 2.8 });

  initMarquee(marquee, { speed: 0.7 });

  if (motion.reduced) return;

  // Escritura del wordmark (máscara con borde suave)
  const vb = wm.viewBox.baseVal;
  wm.insertAdjacentHTML('afterbegin', `<defs>
    <linearGradient id="pt-g" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".85" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="pt-m" maskUnits="userSpaceOnUse" x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}"><rect id="pt-r" x="${vb.x - vb.width * 1.2}" y="${vb.y}" width="${vb.width * 1.2}" height="${vb.height}" fill="url(#pt-g)"/></mask></defs>`);
  wm.querySelector('g')!.setAttribute('mask', 'url(#pt-m)');

  const rot = root.querySelector<HTMLElement>('.portada__rotulo')!;
  const sub = root.querySelector<HTMLElement>('.portada__sub')!;
  const subLines = splitLines(sub);

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.45 });
  tl.to(wm.querySelector('#pt-r'), { attr: { x: vb.x }, duration: 2.4, ease: 'power2.inOut' }, 0)
    .from(rot.children, { y: 14, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.3)
    .from(subLines, { yPercent: 110, duration: 1.1, stagger: 0.08 }, 1.2)
    .add(() => { draw.play(); }, 0.5)
    .from(tags, { y: -60, rotate: (i) => [18, -16, 12][i] ?? 10, opacity: 0, duration: 1.6, ease: 'elastic.out(1, 0.5)', stagger: 0.18 }, 1.4)
    .from(marquee, { opacity: 0, xPercent: 6, duration: 1.4 }, 1.0)
    .from(root.querySelectorAll('.portada__lamina .cinta, .portada__pie'), { opacity: 0, duration: 1, ease: 'power2.out', stagger: 0.15 }, 1.3)
    .from('.cabecera', { opacity: 0, y: -10, duration: 0.9, ease: 'power3.out' }, 1.8);

  // Descenso: al bajar, la escena se aleja en capas (parallax) y el wordmark sube
  const st = { trigger: root, start: 'top top', end: 'bottom top', scrub: true } as const;
  gsap.to('.portada__cabeza', { yPercent: -28, ease: 'none', scrollTrigger: st });
  gsap.to('.portada__lamina', { yPercent: 14, rotate: 4, ease: 'none', scrollTrigger: st });
  tags.forEach((t, i) => gsap.to(t, { y: [-140, -60, -220][i] ?? -100, ease: 'none', scrollTrigger: st }));

  // Inclinación sutil con el puntero (solo desktop)
  if (motion.finePointer) {
    const qx = gsap.quickTo('.portada__lamina', 'x', { duration: 1.2, ease: 'power3.out' });
    const qy = gsap.quickTo('.portada__lamina', 'y', { duration: 1.2, ease: 'power3.out' });
    root.addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      qx(nx * -18); qy(ny * -12);
    });
  }
  ScrollTrigger.refresh();
}
