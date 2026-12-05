// Capítulo V — Del nectario a la botella (travesía horizontal): la sección queda fijada
// y el scroll vertical desplaza un riel con seis estaciones. Un hilo de savia las une
// y, en la fermentación, las burbujas ascienden.
import es from '../content/es.json';
import { gsap, ScrollTrigger, scrollState } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { drawTimeline, revealLines } from '../core/motion';
import { mulberry32 } from '../core/random';
import { laminaNectar, laminaPanal, laminaMosto, laminaLevadura, laminaMaceracion, laminaBotella } from '../illustrations/proceso';

const laminas: Record<string, (alt: string) => string> = {
  nectar: laminaNectar,
  miel: laminaPanal,
  mosto: laminaMosto,
  fermentacion: laminaLevadura,
  maceracion: laminaMaceracion,
  botella: laminaBotella,
};

function burbujas(n: number): string {
  const rnd = mulberry32(9);
  return Array.from({ length: n }, () => {
    const s = 6 + rnd() * 18;
    return `<span class="burbuja" style="--bx:${(rnd() * 100).toFixed(1)}%;--bs:${s.toFixed(1)}px;--bd:${(5 + rnd() * 6).toFixed(2)}s;--bt:${(-rnd() * 10).toFixed(2)}s;--bw:${(rnd() * 30 - 15).toFixed(0)}px"></span>`;
  }).join('');
}

export function renderProceso(): string {
  const p = es.proceso;
  const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  return `
  <section id="proceso" class="capitulo proceso pliego papel--marfil" data-manchas="0.8" aria-labelledby="proceso-titulo">
    <div class="proceso__riel">
      <svg class="proceso__savia" aria-hidden="true" preserveAspectRatio="none"><path class="proceso__savia-fondo"/><path class="proceso__savia-hilo"/></svg>
      <header class="proceso__intro">
        <p class="rotulo proceso__rotulo">${p.rotulo}</p>
        <h2 id="proceso-titulo" class="proceso__titulo">${p.titulo}</h2>
        <p class="proceso__entrada">${p.entrada}</p>
        <p class="rotulo proceso__pista" aria-hidden="true"><span>${p.pista}</span><span class="proceso__pista-flecha"></span></p>
      </header>
      ${p.estaciones.map((e, i) => `
      <article class="estacion estacion--${e.id}" data-estacion="${i}" aria-labelledby="estacion-${e.id}">
        <figure class="estacion__lamina">
          ${e.id === 'fermentacion' ? `<div class="burbujas" aria-hidden="true">${burbujas(34)}</div>` : ''}
          ${laminas[e.id](e.alt)}
          <figcaption class="pie"><span class="fig">${e.fig}</span> — ${e.lugar}</figcaption>
        </figure>
        <div class="estacion__texto">
          <span class="numeral estacion__num" aria-hidden="true">${romanos[i]}</span>
          <h3 id="estacion-${e.id}">${e.titulo}</h3>
          <p>${e.texto}</p>
        </div>
      </article>`).join('')}
    </div>
    <ol class="proceso__progreso" aria-hidden="true">
      ${p.estaciones.map((e) => `<li><span>${e.titulo}</span></li>`).join('')}
    </ol>
  </section>`;
}

export function initProceso(): void {
  const root = document.getElementById('proceso')!;
  const riel = root.querySelector<HTMLElement>('.proceso__riel')!;
  const estaciones = [...root.querySelectorAll<HTMLElement>('.estacion')];
  const progreso = [...root.querySelectorAll<HTMLElement>('.proceso__progreso li')];
  const savia = root.querySelector<SVGSVGElement>('.proceso__savia')!;
  const hilo = savia.querySelector<SVGPathElement>('.proceso__savia-hilo')!;
  const fondo = savia.querySelector<SVGPathElement>('.proceso__savia-fondo')!;

  // Hilo de savia: una línea ondulada que pasa por debajo de cada lámina
  const trazarSavia = (): void => {
    const W = riel.scrollWidth, H = riel.offsetHeight;
    savia.setAttribute('viewBox', `0 0 ${W} ${H}`);
    savia.style.width = `${W}px`;
    const pts = estaciones.map((e) => {
      const fig = e.querySelector<HTMLElement>('.estacion__lamina')!;
      return [e.offsetLeft + fig.offsetLeft + fig.offsetWidth / 2, fig.offsetTop + fig.offsetHeight * 0.92];
    });
    const y0 = H * 0.78;
    let d = `M0 ${y0}`;
    let prev = [0, y0];
    pts.forEach(([x, y]) => {
      const mx = (prev[0] + x) / 2;
      d += `C${mx} ${prev[1]} ${mx} ${y} ${x} ${y}`;
      prev = [x, y];
    });
    d += `C${prev[0] + 200} ${prev[1]} ${W - 200} ${y0} ${W} ${y0}`;
    hilo.setAttribute('d', d);
    fondo.setAttribute('d', d);
  };
  trazarSavia();

  if (motion.reduced) {
    // Modo lectura / movimiento reducido: columna normal, todo visible
    root.classList.add('proceso--lineal');
    return;
  }

  revealLines(root.querySelector<HTMLElement>('.proceso__titulo')!);

  const distancia = (): number => Math.max(0, riel.scrollWidth - window.innerWidth);
  hilo.setAttribute('pathLength', '1');
  hilo.style.strokeDasharray = '1 1';

  const viaje = gsap.to(riel, {
    x: () => -distancia(),
    ease: 'none',
    scrollTrigger: {
      trigger: root,
      pin: true,
      start: 'top top',
      end: () => `+=${distancia()}`,
      scrub: 0.7,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onRefresh: trazarSavia,
      onUpdate: (st) => {
        hilo.style.strokeDashoffset = String(1 - st.progress);
        const i = Math.min(estaciones.length - 1, Math.floor(st.progress * estaciones.length * 1.02));
        progreso.forEach((li, k) => li.classList.toggle('es-actual', k === i));
        progreso.forEach((li, k) => li.classList.toggle('es-pasada', k < i));
      },
    },
  });
  hilo.style.strokeDashoffset = '1';

  // Cada estación se dibuja cuando entra al riel
  estaciones.forEach((e) => {
    const svg = e.querySelector<SVGSVGElement>('.proceso-svg')!;
    const tl = drawTimeline(svg, { duration: 2 });
    ScrollTrigger.create({ trigger: e, containerAnimation: viaje, start: 'left 78%', once: true, onEnter: () => tl.play() });
    gsap.from(e.querySelector('.estacion__texto'), {
      y: 60, opacity: 0, ease: 'power2.out',
      scrollTrigger: { trigger: e, containerAnimation: viaje, start: 'left 85%', end: 'left 45%', scrub: true },
    });
    // la lámina sube levemente al cruzar: sensación de ascenso
    gsap.fromTo(e.querySelector('.estacion__lamina'), { y: 50, rotate: 2 }, {
      y: -40, rotate: -1.5, ease: 'none',
      scrollTrigger: { trigger: e, containerAnimation: viaje, start: 'left right', end: 'right left', scrub: true },
    });
  });

  // Burbujas: suben más rápido cuando el visitante avanza rápido
  const nube = root.querySelector<HTMLElement>('.burbujas');
  if (nube) {
    let ritmo = 1;
    let anims: Animation[] = [];
    gsap.ticker.add(() => {
      if (!anims.length) anims = nube.getAnimations({ subtree: true });
      const objetivo = 1 + Math.min(3, Math.abs(scrollState.velocity) * 0.08);
      if (Math.abs(objetivo - ritmo) < 0.01) return;
      ritmo += (objetivo - ritmo) * 0.08;
      anims.forEach((a) => { a.playbackRate = ritmo; });
    });
  }
}
