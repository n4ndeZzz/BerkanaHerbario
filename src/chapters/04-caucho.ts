// Capítulo IV — El árbol de caucho: lámina gigante vertical que se dibuja al descender,
// de la copa a la raíz, con seis puntos de interés que abren una ficha con lupa.
import es from '../content/es.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { revealLines } from '../core/motion';
import { heveaArbolSVG, PUNTOS_ARBOL, ARBOL_W, ARBOL_H } from '../illustrations/hevea-arbol';
import { detalleSVG } from '../illustrations/hevea-detalles';
import { icon } from '../components/icons';

export function renderCaucho(): string {
  const c = es.caucho;
  return `
  <section id="caucho" class="capitulo caucho pliego papel--selva" data-manchas="0.6" aria-labelledby="caucho-titulo">
    <div class="caucho__rejilla">
      <div class="caucho__lado">
        <div class="caucho__fijo">
          <p class="rotulo caucho__rotulo">${c.rotulo}</p>
          <h2 id="caucho-titulo" class="caucho__titulo">${c.titulo}</h2>
          <p class="caucho__entrada">${c.entrada}</p>
          <p class="rotulo caucho__instruccion"><span class="caucho__instruccion-punto" aria-hidden="true"></span><span class="solo-tactil">${c.instruccion}</span><span class="solo-fino">${c.instruccionFina}</span></p>
          <div class="caucho__profundidad" aria-hidden="true">
            <ol>${c.profundidad.map((p) => `<li>${p}</li>`).join('')}</ol>
            <span class="caucho__plomada"></span>
          </div>
        </div>
      </div>

      <figure class="caucho__lamina">
        <div class="caucho__arbol">
        ${heveaArbolSVG(c.lamina_alt)}
        ${c.puntos.map((p, i) => {
          const [x, y] = PUNTOS_ARBOL[p.id];
          return `
          <div class="caucho__punto" data-punto="${p.id}" style="--x:${(x / ARBOL_W).toFixed(4)};--y:${(y / ARBOL_H).toFixed(4)}">
            <button class="caucho__boton" type="button" aria-expanded="false" aria-controls="ficha-${p.id}">
              <span aria-hidden="true">${i + 1}</span>
              <span class="sr-only">${p.titulo}</span>
            </button>
            <span class="caucho__guia" aria-hidden="true"></span>
            <div class="caucho__ficha" id="ficha-${p.id}" role="region" aria-label="${p.titulo}" hidden>
              <div class="caucho__lupa">
                <div class="caucho__lente">${detalleSVG(p.id)}</div>
                <span class="caucho__mango" aria-hidden="true"></span>
              </div>
              <div class="caucho__ficha-texto">
                <p class="caucho__ficha-fig pie"><span class="fig">${p.fig}</span></p>
                <h3>${p.titulo}</h3>
                <p>${p.texto}</p>
              </div>
              <button class="caucho__cerrar" type="button" aria-label="${c.cerrar}">${icon('cerrar')}</button>
            </div>
          </div>`;
        }).join('')}
        </div>
        <figcaption class="pie caucho__pie">${c.lamina}</figcaption>
      </figure>
      <div class="caucho__margen" aria-hidden="true"></div>
    </div>

    <div class="caucho__cierre">
      <blockquote class="caucho__matiz">
        <p>${c.matiz}</p>
        <footer class="pie">${c.matizPie}</footer>
      </blockquote>
    </div>
  </section>`;
}

export function initCaucho(): void {
  const root = document.getElementById('caucho')!;
  const puntos = [...root.querySelectorAll<HTMLElement>('.caucho__punto')];
  const svg = root.querySelector<SVGSVGElement>('.arbol-svg')!;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ancho = matchMedia('(min-width: 861px)');
  let activo: HTMLElement | null = null;
  let fijadoPorUsuario = false;

  const abrir = (p: HTMLElement | null, opts: { foco?: boolean } = {}): void => {
    if (p === activo) return;
    if (activo) {
      activo.classList.remove('es-activo');
      activo.querySelector('.caucho__boton')!.setAttribute('aria-expanded', 'false');
      const viejo = activo.querySelector<HTMLElement>('.caucho__ficha')!;
      if (motion.reduced) viejo.hidden = true;
      else gsap.to(viejo, { autoAlpha: 0, y: 8, duration: 0.25, onComplete: () => { viejo.hidden = true; } });
    }
    activo = p;
    if (!p) return;
    p.classList.add('es-activo');
    p.querySelector('.caucho__boton')!.setAttribute('aria-expanded', 'true');
    const ficha = p.querySelector<HTMLElement>('.caucho__ficha')!;
    gsap.killTweensOf(ficha);
    ficha.hidden = false;
    if (motion.reduced) gsap.set(ficha, { autoAlpha: 1, y: 0 });
    else {
      gsap.fromTo(ficha, { autoAlpha: 0, y: 14, rotate: -3 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.7, ease: 'back.out(1.6)' });
      gsap.fromTo(ficha.querySelector('.caucho__lupa'), { scale: 0.55, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.8)' });
    }
    if (opts.foco) ficha.querySelector<HTMLElement>('.caucho__cerrar')!.focus({ preventScroll: true });
  };

  // En escritorio, el descenso abre la ficha del punto más profundo que está en la franja central
  const disparadores: ScrollTrigger[] = [];
  function sincronizar(): void {
    if (!ancho.matches) return;
    const i = disparadores.map((d) => d.isActive).lastIndexOf(true);
    if (i >= 0) { fijadoPorUsuario = false; abrir(puntos[i]); }
    else if (!fijadoPorUsuario) abrir(null);
  }

  puntos.forEach((p) => {
    const boton = p.querySelector<HTMLButtonElement>('.caucho__boton')!;
    boton.addEventListener('click', () => {
      fijadoPorUsuario = true;
      // con puntero fino el hover ya la abrió: el clic la fija; en táctil, el toque alterna
      abrir(fino || activo !== p ? p : null);
    });
    if (fino) boton.addEventListener('mouseenter', () => { fijadoPorUsuario = true; abrir(p); });
    p.querySelector('.caucho__cerrar')!.addEventListener('click', () => { abrir(null); boton.focus({ preventScroll: true }); });
    p.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activo === p) { abrir(null); boton.focus({ preventScroll: true }); }
    });
    disparadores.push(ScrollTrigger.create({ trigger: boton, start: 'top 62%', end: 'bottom 28%', onToggle: sincronizar }));
  });
  document.addEventListener('click', (e) => {
    if (activo && !activo.contains(e.target as Node)) abrir(null);
  });

  // Plomada del profundímetro: copa → tronco → raíz
  const plomada = root.querySelector<HTMLElement>('.caucho__plomada');
  if (plomada) {
    gsap.fromTo(plomada, { '--prof': 0 }, { '--prof': 1, ease: 'none', scrollTrigger: { trigger: svg, start: 'top 50%', end: 'bottom 50%', scrub: true } });
  }

  if (motion.reduced) return;

  revealLines(root.querySelector<HTMLElement>('.caucho__titulo')!);
  revealLines(root.querySelector<HTMLElement>('.caucho__entrada')!, { start: 'top 88%' });

  // Cada parte del árbol se dibuja ligada al descenso
  root.querySelectorAll<SVGGElement>('[data-parte]').forEach((g) => {
    const trazos = [...g.querySelectorAll<SVGGeometryElement>('[data-trazo]')];
    const trama = [...g.querySelectorAll<SVGElement>('[data-trama]')];
    const extras = [...g.querySelectorAll<SVGElement>('[data-aparece]')];
    trazos.forEach((t) => { t.setAttribute('pathLength', '1'); t.style.strokeDasharray = '1 1'; t.style.strokeDashoffset = '1'; });
    const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: 'top 82%', end: 'bottom 70%', scrub: 0.8 } });
    tl.to(trazos, { strokeDashoffset: 0, ease: 'none', duration: 3, stagger: { each: 3 / Math.max(trazos.length, 1) } });
    if (trama.length) { gsap.set(trama, { opacity: 0 }); tl.to(trama, { opacity: 1, duration: 1, stagger: 0.02 }, 0.8); }
    if (extras.length) { gsap.set(extras, { opacity: 0 }); tl.to(extras, { opacity: 1, duration: 0.6, stagger: 0.1 }, 2.4); }
  });

  // Los puntos aparecen con un golpe de tinta al llegar
  puntos.forEach((p) => {
    gsap.from(p.querySelector('.caucho__boton'), { scale: 0, rotate: -90, duration: 0.8, ease: 'back.out(2.2)', scrollTrigger: { trigger: p, start: 'top 75%', once: true } });
  });

  // Matiz final
  revealLines(root.querySelector<HTMLElement>('.caucho__matiz p')!);
}
