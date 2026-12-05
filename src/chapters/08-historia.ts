// Capítulo VIII — Historia de la hidromiel (travesía horizontal): los hitos cuelgan de un cordel
// como etiquetas de herbario; al avanzar el riel se balancean con la inercia del viaje.
import es from '../content/es.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { drawTimeline, revealLines } from '../core/motion';
import { marqueeHTML, initMarquee } from '../components/marquee';
import { vinetas } from '../illustrations/historia';

export function renderHistoria(): string {
  const h = es.historia;
  return `
  <section id="historia" class="capitulo historia pliego papel--marfil" data-manchas="0.8" aria-labelledby="historia-titulo">
    ${marqueeHTML({ items: h.marquesina, tilt: -4, className: 'historia__marquesina' })}
    <div class="historia__riel">
      <span class="historia__cordel" aria-hidden="true"></span>
      <header class="historia__intro">
        <p class="rotulo historia__rotulo">${h.rotulo}</p>
        <h2 id="historia-titulo" class="historia__titulo">${h.titulo}</h2>
        <p class="historia__entrada">${h.entrada}</p>
      </header>
      <ol class="historia__hitos">
        ${h.hitos.map((t, i) => `
        <li class="hito" data-hito="${t.id}" style="--cuelga:${[46, 70, 52, 78, 44, 66][i]}px;--giro:${[-2, 1.5, -1, 2, -1.5, 1][i]}deg">
          <span class="hito__hilo" aria-hidden="true"></span>
          <article class="hito__etiqueta" aria-labelledby="hito-${t.id}">
            <span class="hito__ojal" aria-hidden="true"></span>
            <p class="hito__fecha numeral">${t.fecha}</p>
            <p class="rotulo hito__lugar">${t.lugar}</p>
            <div class="hito__vineta">${vinetas[t.id]()}</div>
            <h3 id="hito-${t.id}">${t.titulo}</h3>
            <p class="hito__texto">${t.texto}</p>
            <p class="pie hito__fuente">${t.fuente}</p>
          </article>
        </li>`).join('')}
      </ol>
      <div class="historia__cierre">
        <p class="historia__frase">${h.cierre}</p>
      </div>
    </div>
  </section>`;
}

export function initHistoria(): void {
  const root = document.getElementById('historia')!;
  const riel = root.querySelector<HTMLElement>('.historia__riel')!;
  const hitos = [...root.querySelectorAll<HTMLElement>('.hito')];
  initMarquee(root.querySelector<HTMLElement>('.historia__marquesina')!, { speed: 0.4 });

  if (motion.reduced) {
    root.classList.add('historia--lineal');
    return;
  }
  revealLines(root.querySelector<HTMLElement>('.historia__titulo')!);

  const distancia = (): number => Math.max(0, riel.scrollWidth - window.innerWidth);
  let velocidad = 0, ultimo = 0;
  const viaje = gsap.to(riel, {
    x: () => -distancia(),
    ease: 'none',
    scrollTrigger: {
      trigger: root,
      pin: true,
      start: 'top top',
      end: () => `+=${distancia() * 1.1}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });

  hitos.forEach((h) => {
    const svg = h.querySelector<SVGSVGElement>('.hito-svg')!;
    const tl = drawTimeline(svg, { duration: 1.8 });
    ScrollTrigger.create({ trigger: h, containerAnimation: viaje, start: 'left 80%', once: true, onEnter: () => tl.play() });
  });

  // Balanceo: las etiquetas se inclinan contra el avance y vuelven como un péndulo
  const angulos = hitos.map(() => ({ a: 0, v: 0 }));
  gsap.ticker.add(() => {
    const x = Number(gsap.getProperty(riel, 'x'));
    velocidad = x - ultimo;
    ultimo = x;
    if (!viaje.scrollTrigger?.isActive && Math.abs(velocidad) < 0.01 && angulos.every((o) => Math.abs(o.a) < 0.01)) return;
    angulos.forEach((o, i) => {
      const empuje = gsap.utils.clamp(-14, 14, velocidad * 0.35);
      o.v += (empuje - o.a) * (0.05 + i * 0.004) - o.v * 0.12;
      o.a += o.v;
      hitos[i].style.setProperty('--balanceo', `${o.a.toFixed(2)}deg`);
    });
  });
}
