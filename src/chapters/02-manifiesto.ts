// Capítulo II — Manifiesto: frase corta y fuerte, quiénes son y la etiqueta como lámina.
import es from '../content/es.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { revealLines } from '../core/motion';
import { specimenTag } from '../components/tag';
import { tape } from '../components/tape';

export function renderManifiesto(): string {
  const m = es.manifiesto;
  const base = import.meta.env.BASE_URL;
  return `
  <section id="manifiesto" class="capitulo manifiesto pliego papel--marfil" data-manchas="0.9" aria-labelledby="manifiesto-titulo">
    <span class="pliegue manifiesto__pliegue" aria-hidden="true"></span>
    <div class="manifiesto__rejilla">
      <div class="manifiesto__texto">
        <p class="rotulo manifiesto__rotulo">${m.rotulo}</p>
        <h2 id="manifiesto-titulo" class="manifiesto__frase">${m.frase}</h2>
        <div class="manifiesto__cuerpo">
          ${m.parrafos.map((p) => `<p>${p}</p>`).join('')}
        </div>
        <div class="manifiesto__nombre">
          ${specimenTag({ title: m.nombre.titulo, detail: m.nombre.detalle, rot: -3, cordel: 46, cordelRot: -8, className: 'manifiesto__tag' })}
          <p class="pie manifiesto__nombre-texto">${m.nombreTexto}</p>
        </div>
      </div>

      <figure class="manifiesto__lamina">
        <div class="manifiesto__etiqueta">
          ${tape({ rot: -6, width: 120, height: 30, style: 'top:-14px;left:50%;translate:-50% 0' })}
          <img src="${base}img/etiqueta-frontal-640.webp" width="640" height="1024" loading="lazy" decoding="async" alt="${m.lamina_alt}" />
        </div>
        <figcaption class="pie">${m.lamina}</figcaption>
      </figure>
    </div>
  </section>`;
}

export function initManifiesto(): void {
  const root = document.getElementById('manifiesto')!;
  const frase = root.querySelector<HTMLElement>('.manifiesto__frase')!;
  const etiqueta = root.querySelector<HTMLElement>('.manifiesto__etiqueta')!;
  const resaltado = root.querySelector<HTMLElement>('.resaltado');

  if (motion.reduced) return;

  // El pliego se despliega al entrar (transición de capítulo)
  gsap.fromTo(root.querySelector('.manifiesto__rejilla'),
    { rotateX: 14, transformPerspective: 1600, transformOrigin: '50% 0%', y: 60, opacity: 0.4 },
    { rotateX: 0, y: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: root, start: 'top 95%', end: 'top 35%', scrub: true } });
  gsap.fromTo(root.querySelector('.manifiesto__pliegue'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top 90%', end: 'top 40%', scrub: true } });

  revealLines(frase, { start: 'top 80%' });
  root.querySelectorAll<HTMLElement>('.manifiesto__cuerpo p').forEach((p, i) => revealLines(p, { delay: 0.2 + i * 0.1, start: 'top 88%' }));

  // Cinta de herbario que resalta «paciencia»
  if (resaltado) gsap.fromTo(resaltado, { '--resaltado': 0 }, { '--resaltado': 1, duration: 1, ease: 'power3.inOut', delay: 0.8, scrollTrigger: { trigger: frase, start: 'top 75%', once: true } });

  // La etiqueta se inclina con el scroll
  gsap.fromTo(etiqueta, { rotate: -7, y: 40 }, { rotate: 3, y: -30, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from(root.querySelector('.manifiesto__tag'), { rotate: 16, y: -30, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.5)', scrollTrigger: { trigger: root.querySelector('.manifiesto__cuerpo'), start: 'bottom 92%', once: true } });

  ScrollTrigger.refresh();
}
