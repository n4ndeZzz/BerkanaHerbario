// Capítulo VII — Especímenes de otras latitudes (arrastre libre): una mesa de naturalista
// mucho más grande que la pantalla. Con ratón se arrastra en 2D con inercia; en táctil, de lado
// (lo vertical lo pone el propio scroll); con teclado, flechas y Tab entre especímenes.
import es from '../content/es.json';
import { gsap, ScrollTrigger } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { revealLines, drawTimeline } from '../core/motion';
import { laminaUchuva, laminaFresa, laminaCereza, laminaCanela, miniMapa, lupaGrabada } from '../illustrations/especimenes';
import { heveaLeafSVG } from '../illustrations/hevea-hoja';
import { tape } from '../components/tape';
import { specimenTag } from '../components/tag';

const laminas: Record<string, (alt: string) => string> = { uchuva: laminaUchuva, fresa: laminaFresa, cereza: laminaCereza, canela: laminaCanela };
// posición en la mesa de escritorio (% del lienzo, para los hilos) e inclinación de cada pliego;
// las posiciones reales viven en el CSS (cambian en móvil)
const sitio: Record<string, [number, number, number]> = { uchuva: [25, 50, -4], fresa: [75, 46, 3], cereza: [27, 82, 2.5], canela: [73, 80, -3] };

export function renderMaceracion(): string {
  const m = es.maceracion;
  return `
  <section id="maceracion" class="capitulo maceracion" aria-labelledby="maceracion-titulo">
    <div class="maceracion__ventana pliego" data-manchas="1" tabindex="0" role="region" aria-roledescription="mesa arrastrable" aria-label="${m.teclado}">
      <div class="mesa">
        <svg class="mesa__hilos" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${m.especimenes.map((e) => `<path d="M50 22L${sitio[e.id][0]} ${sitio[e.id][1]}" vector-effect="non-scaling-stroke"/>`).join('')}
        </svg>

        <header class="mesa__centro">
          <p class="rotulo">${m.rotulo}</p>
          <h2 id="maceracion-titulo">${m.titulo}</h2>
          <p class="mesa__idea">${m.idea}</p>
          <div class="mesa__miel">
            ${heveaLeafSVG({ idPrefix: 'mesa-hoja', callout: false, label: '' }).replace('role="img" aria-label=""', 'aria-hidden="true"')}
            ${specimenTag({ title: m.centro.titulo, detail: m.centro.detalle, rot: -5, cordel: 40, cordelRot: -14, className: 'mesa__miel-tag' })}
          </div>
        </header>

        ${m.especimenes.map((e) => {
          const r = sitio[e.id][2];
          return `
        <article class="pieza" data-pieza="${e.id}" tabindex="0" style="--pr:${r}deg" aria-labelledby="pieza-${e.id}">
          <div class="pieza__pliego">
            ${tape({ rot: -8, width: 110, height: 28, style: 'top:-12px;left:18%' })}
            ${tape({ rot: -38, width: 90, height: 26, style: 'bottom:56px;right:-30px' })}
            ${laminas[e.id](e.alt)}
            <p class="pie pieza__fig"><span class="fig">${e.fig}</span> — <em>${e.cientifico}</em></p>
          </div>
          <div class="pieza__ficha">
            <p class="rotulo pieza__familia">${e.familia}</p>
            <h3 id="pieza-${e.id}">${e.nombre} <em>${e.cientifico}</em></h3>
            <p class="pieza__origen"><span class="rotulo">${m.verMapa}:</span> ${e.origen}</p>
            <p class="pieza__texto">${e.texto}</p>
            <figure class="pieza__mapa">${miniMapa(e.mapa, `${m.verMapa}: ${e.origen}`)}</figure>
          </div>
        </article>`;
        }).join('')}

        <p class="mesa__nota" aria-hidden="true">${m.nota}</p>
        <div class="mesa__hoja mesa__hoja--1" aria-hidden="true">${heveaLeafSVG({ idPrefix: 'mesa-seca1', callout: false, label: '' }).replace('role="img" aria-label=""', '')}</div>
        <div class="mesa__hoja mesa__hoja--2" aria-hidden="true">${heveaLeafSVG({ idPrefix: 'mesa-seca2', callout: false, label: '' }).replace('role="img" aria-label=""', '')}</div>
        ${lupaGrabada()}
        <svg class="mesa__rosa" viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r="34" fill="none" stroke="currentColor" stroke-width=".6"/><circle r="40" fill="none" stroke="currentColor" stroke-width=".4" stroke-dasharray="1 2"/>
          <path d="M0-46L5 0 0 46-5 0Z" fill="none" stroke="currentColor" stroke-width=".7"/><path d="M0-46L5 0H0ZM0 46L-5 0H0Z" fill="currentColor"/>
          <path d="M-46 0L0 4 46 0 0-4Z" fill="none" stroke="currentColor" stroke-width=".6"/><path d="M46 0L0 4V0ZM-46 0L0-4V0Z" fill="currentColor" opacity=".8"/>
          <text y="-38" text-anchor="middle" font-size="10" font-family="'Aileron',sans-serif" font-style="italic" fill="currentColor">N</text>
        </svg>
        <div class="mesa__regla" aria-hidden="true"></div>
      </div>
      <p class="maceracion__pista" aria-hidden="true"><span class="solo-fino">${m.pistaFina}</span><span class="solo-tactil">${m.pistaTactil}</span></p>
    </div>
  </section>`;
}

export function initMaceracion(): void {
  const root = document.getElementById('maceracion')!;
  const ventana = root.querySelector<HTMLElement>('.maceracion__ventana')!;
  const mesa = root.querySelector<HTMLElement>('.mesa')!;
  const piezas = [...root.querySelectorAll<HTMLElement>('.pieza')];
  const pista = root.querySelector<HTMLElement>('.maceracion__pista')!;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Las láminas se dibujan la primera vez que asoman en la ventana
  const dibujos = new Map<Element, gsap.core.Timeline>();
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      dibujos.get(en.target)?.play();
      io.unobserve(en.target);
    });
  }, { root: motion.reduced ? null : ventana, threshold: 0.25 });

  if (motion.reduced) {
    root.classList.add('maceracion--lineal');
    piezas.forEach((p) => io.observe(p));
    return;
  }
  piezas.forEach((p) => { dibujos.set(p, drawTimeline(p.querySelector<SVGSVGElement>('.especimen-svg')!, { duration: 2.2 })); io.observe(p); });
  revealLines(root.querySelector<HTMLElement>('.mesa__idea')!, { start: 'top 90%' });

  // ── Estado de la mesa: desplazamiento del arrastre + base ligada al scroll ──
  // Escritorio: el scroll recorre la mesa de arriba abajo y el ratón la mueve en 2D.
  // Móvil: la mesa es una franja; el scroll la recorre de lado y el dedo la ajusta.
  const estrecho = matchMedia('(max-width: 860px)');
  let ancho = 0, alto = 0, vw = 0, vh = 0;
  let dx = 0, dy = 0;            // desplazamiento por arrastre (relativo a la base)
  let base = 0;                  // progreso del scroll por el capítulo (0 → 1)
  let vx = 0, vy = 0;            // velocidad (inercia)
  let x = 0, y = 0;              // posición aplicada
  const medir = (): void => {
    ancho = mesa.offsetWidth; alto = mesa.offsetHeight;
    vw = ventana.clientWidth; vh = ventana.clientHeight;
  };
  const baseX = (): number => (estrecho.matches ? -(ancho - vw) * base : -(ancho - vw) / 2);
  const baseY = (): number => (estrecho.matches ? -(alto - vh) / 2 : -(alto - vh) * (0.08 + base * 0.84));
  const limitar = (): void => {
    const bx = baseX(), by = baseY();
    x = Math.min(0, Math.max(-(ancho - vw), bx + dx));
    y = Math.min(0, Math.max(-(alto - vh), by + dy));
    dx = x - bx; dy = y - by;
  };
  const aplicar = (): void => { mesa.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; };
  medir(); limitar(); aplicar();
  window.addEventListener('resize', () => { medir(); limitar(); aplicar(); });

  ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => { base = st.progress; },
  });
  let visible = false;
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (st) => { visible = st.isActive; } });

  // ── Arrastre con puntero ──
  let arrastrando = false, ultimoX = 0, ultimoY = 0, ultimoT = 0, movido = 0;
  ventana.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    arrastrando = true; movido = 0;
    ultimoX = e.clientX; ultimoY = e.clientY; ultimoT = performance.now();
    vx = vy = 0;
    ventana.classList.add('es-arrastrando');
  });
  window.addEventListener('pointermove', (e) => {
    if (!arrastrando) return;
    const t = performance.now(), dt = Math.max(1, t - ultimoT);
    const mx = e.clientX - ultimoX;
    const my = e.pointerType === 'mouse' ? e.clientY - ultimoY : 0; // en táctil, lo vertical es scroll
    dx += mx; dy += my;
    vx = (mx / dt) * 16; vy = (my / dt) * 16;
    movido += Math.abs(mx) + Math.abs(my);
    ultimoX = e.clientX; ultimoY = e.clientY; ultimoT = t;
    if (movido > 6) pista.classList.add('es-oculta');
  });
  const soltar = (): void => { arrastrando = false; ventana.classList.remove('es-arrastrando'); };
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);
  // un arrastre no debe activar el enlace o foco de lo que haya debajo
  ventana.addEventListener('click', (e) => { if (movido > 6) { e.preventDefault(); e.stopPropagation(); } }, true);

  // ── Teclado: flechas mueven la mesa; Tab lleva a cada espécimen ──
  ventana.addEventListener('keydown', (e) => {
    const paso = e.shiftKey ? 320 : 140;
    const mapa: Record<string, [number, number]> = { ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] };
    const m = mapa[e.key];
    if (!m) return;
    e.preventDefault();
    vx = m[0] / 8; vy = m[1] / 8;
    pista.classList.add('es-oculta');
  });
  piezas.forEach((p) => {
    p.addEventListener('focus', () => {
      // centra el espécimen en la ventana
      const objetivoX = -(p.offsetLeft - vw / 2 + p.offsetWidth / 2);
      const objetivoY = -(p.offsetTop - vh / 2 + p.offsetHeight / 2);
      const o = { x, y };
      gsap.to(o, {
        x: objetivoX, y: objetivoY, duration: 0.9, ease: 'power3.inOut',
        onUpdate: () => { dx = o.x - baseX(); dy = o.y - baseY(); },
      });
      ventana.scrollLeft = 0; ventana.scrollTop = 0; // el foco no debe desplazar la ventana nativa
    });
    // en táctil, tocar el pliego muestra/oculta su mapa
    if (!fino) p.addEventListener('click', () => p.classList.toggle('es-abierta'));
  });

  // ── Bucle: inercia y suavizado ──
  gsap.ticker.add(() => {
    if (!visible) return;
    if (!arrastrando) {
      dx += vx; dy += vy;
      vx *= 0.92; vy *= 0.92;
      if (Math.abs(vx) < 0.05) vx = 0;
      if (Math.abs(vy) < 0.05) vy = 0;
    }
    limitar();
    aplicar();
  });
}
