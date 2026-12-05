// Capítulo III — Neotrópico (descenso): el mapa queda fijo mientras el texto baja;
// la costa se dibuja con el scroll, Colombia se resalta, los contadores avanzan
// y el capítulo termina entrando a la selva.
import es from '../content/es.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { revealLines } from '../core/motion';
import { mapaNeotropicoSVG } from '../illustrations/mapa-neotropico';

const fmt = new Intl.NumberFormat('es-CO');

export function renderNeotropico(): string {
  const n = es.neotropico;
  const base = import.meta.env.BASE_URL;
  return `
  <section id="neotropico" class="capitulo neotropico pliego" data-manchas="1" aria-labelledby="neotropico-titulo">
    <div class="neotropico__rejilla">
      <figure class="neotropico__mapa">
        <div class="neotropico__mapa-fijo">
          ${mapaNeotropicoSVG(n.lamina_alt)}
          <figcaption class="pie">${n.lamina}</figcaption>
        </div>
      </figure>

      <div class="neotropico__texto">
        <header class="neotropico__cabeza">
          <p class="rotulo neotropico__rotulo">${n.rotulo}</p>
          <h2 id="neotropico-titulo" class="neotropico__titulo">${n.titulo}</h2>
        </header>
        ${n.bloques.map((b, i) => `
          <article class="neotropico__bloque" data-bloque="${i}">
            <span class="numeral neotropico__num" aria-hidden="true">${['i', 'ii', 'iii'][i]}</span>
            <h3>${b.titulo}</h3>
            <p>${b.texto}</p>
            ${i === 2 ? `
              <dl class="neotropico__cifras">
                ${n.cifras.map((c) => `
                  <div class="cifra">
                    <dt class="cifra__valor numeral"><span class="cifra__pre">${c.prefijo}</span><span data-contador="${c.valor}">${fmt.format(c.valor)}</span><span>${c.sufijo}</span></dt>
                    <dd class="cifra__texto">${c.texto}</dd>
                  </div>`).join('')}
              </dl>
              <p class="pie neotropico__fuente">${n.fuente}</p>` : ''}
          </article>`).join('')}
      </div>
    </div>

    <div class="neotropico__umbral" aria-labelledby="neotropico-umbral">
      <img class="neotropico__bosque" src="${base}img/bosque-grabado.webp" width="1200" height="679" loading="lazy" decoding="async" alt="" />
      <p id="neotropico-umbral" class="neotropico__umbral-texto">${n.umbral}</p>
      <p class="pie neotropico__umbral-pie">${n.umbralPie}</p>
    </div>
  </section>`;
}

export function initNeotropico(): void {
  const root = document.getElementById('neotropico')!;
  const svg = root.querySelector<SVGSVGElement>('.mapa-neo')!;
  const costa = [...svg.querySelectorAll<SVGPathElement>('[data-trazo]')];
  const trama = [...svg.querySelectorAll<SVGElement>('[data-trama]')];
  const lineas = svg.querySelector('[data-mapa-lineas]');
  const colombia = svg.querySelector('[data-mapa-colombia]');
  const taraza = svg.querySelector('[data-mapa-taraza]');
  const contadores = [...root.querySelectorAll<HTMLElement>('[data-contador]')];
  const umbral = root.querySelector<HTMLElement>('.neotropico__umbral')!;

  if (motion.reduced) return;

  revealLines(root.querySelector<HTMLElement>('.neotropico__titulo')!);
  root.querySelectorAll<HTMLElement>('.neotropico__bloque p:not(.pie)').forEach((p) => revealLines(p, { start: 'top 82%' }));

  // Descenso: el mapa se dibuja ligado al scroll a lo largo de los bloques de texto
  costa.forEach((p) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = '1'; });
  gsap.set([...trama, lineas], { opacity: 0 });
  gsap.set([colombia, taraza], { opacity: 0 });
  gsap.set(colombia, { scale: 0.92, transformOrigin: '50% 50%', transformBox: 'fill-box' });

  const bloques = root.querySelectorAll<HTMLElement>('.neotropico__bloque');
  const tl = gsap.timeline({
    scrollTrigger: matchMedia('(max-width: 860px)').matches
      ? { trigger: svg, start: 'top 85%', end: 'bottom 60%', scrub: 0.8 }
      : { trigger: root.querySelector('.neotropico__cabeza'), start: 'bottom 70%', end: () => `+=${bloques[0].offsetHeight * 2.2}`, scrub: 0.8 },
  });
  tl.to(costa, { strokeDashoffset: 0, ease: 'none', duration: 3, stagger: { each: 0.04 } })
    .to(trama, { opacity: 1, duration: 1, stagger: 0.1 }, 1.4)
    .to(lineas, { opacity: 1, duration: 0.8 }, 2.2)
    .to(colombia, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' }, 3.2)
    .to(taraza, { opacity: 1, duration: 0.5 }, 3.8);

  // Contadores
  ScrollTrigger.create({
    trigger: root.querySelector('.neotropico__cifras'),
    start: 'top 80%',
    once: true,
    onEnter: () => contadores.forEach((el, i) => {
      const fin = Number(el.dataset.contador);
      const o = { v: 0 };
      gsap.to(o, { v: fin, duration: fin > 100 ? 2.2 : 1.2, delay: i * 0.15, ease: 'power3.out', onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)); } });
    }),
  });

  // Entrada a la selva: el papel se oscurece y el bosque asciende
  gsap.fromTo(umbral, { '--oscuridad': 0 }, { '--oscuridad': 1, ease: 'none', scrollTrigger: { trigger: umbral, start: 'top 85%', end: 'bottom bottom', scrub: true } });
  gsap.fromTo(root.querySelector('.neotropico__bosque'), { yPercent: 30, scale: 0.92 }, { yPercent: -6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: umbral, start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
