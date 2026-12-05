// Capítulo IX — La carta: los cuatro cócteles de la casa como páginas de un cuaderno.
// Cada página junta la foto del trago (pegada con cinta, se inclina con el puntero) y su lámina
// de cristalería grabada; el texto sigue la composición de la carta impresa.
// El riel es un desplazamiento horizontal nativo (rueda, táctil, teclado) con arrastre e inercia.
import es from '../content/es.json';
import producto from '../content/producto.json';
import { gsap } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { drawTimeline, revealLines } from '../core/motion';
import { tape } from '../components/tape';
import { specimenTag } from '../components/tag';
import { icon } from '../components/icons';
import { cristales } from '../illustrations/cristaleria';

const ROMANOS = ['I', 'II', 'III', 'IV'];

function foto(id: string, alt: string): string {
  const base = `${import.meta.env.BASE_URL}img/coctel-${id}`;
  const set = (ext: string): string => [480, 800, 1122].map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  const sizes = '(max-width: 860px) 62vw, 17rem';
  return `<picture>
    <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
    <img src="${base}-800.webp" srcset="${set('webp')}" sizes="${sizes}" width="800" height="1000" loading="lazy" decoding="async" alt="${alt}">
  </picture>`;
}

export function renderCocteles(): string {
  const c = es.cocteles;
  return `
  <section id="cocteles" class="capitulo cocteles pliego papel--crema" data-manchas="0.6" aria-labelledby="cocteles-titulo">
    <div class="carta">
      <header class="carta__cabecera">
        <p class="rotulo carta__rotulo">${c.rotulo}</p>
        <h2 id="cocteles-titulo" class="carta__titulo">${c.titulo}</h2>
        <p class="carta__entrada">${c.entrada}</p>
        <nav class="carta__nav" aria-label="Cócteles de la carta">
          <button type="button" class="carta__flecha" data-dir="-1" aria-label="${c.anterior}">${icon('flechaDer')}</button>
          <ol class="carta__indice">
            ${c.items.map((t, i) => `<li><button type="button" class="carta__num numeral" data-ir="${i}" aria-label="${t.nombre}, ${t.momento.toLowerCase()}">${ROMANOS[i]}</button></li>`).join('')}
          </ol>
          <button type="button" class="carta__flecha" data-dir="1" aria-label="${c.siguiente}">${icon('flechaDer')}</button>
        </nav>
        <p class="pie carta__pista"><span class="solo-fino">${c.instruccionFina}</span><span class="solo-tactil">${c.instruccionTactil}</span></p>
      </header>

      <div class="carta__riel" tabindex="0" role="region" aria-label="La carta: ${c.items.map((t) => t.nombre).join(', ')}">
        ${c.items.map((t, i) => `
        <article class="trago" data-trago="${t.id}" aria-labelledby="trago-${t.id}" style="--giro:${[-2.2, 1.6, -1.2, 2][i]}deg">
          <div class="trago__laminas">
            <figure class="trago__foto">
              <div class="trago__copia">
                ${tape({ rot: [-5, 4, -3, 6][i], width: 96, height: 26, style: 'top:-12px;left:50%;translate:-50% 0' })}
                ${foto(t.id, t.alt)}
              </div>
              <figcaption class="pie"><span class="fig">${t.fig}</span> — ${t.nombre}, en ${t.copa.toLowerCase()}.</figcaption>
            </figure>
            <div class="trago__grabado" aria-hidden="true">${cristales[t.id]()}</div>
            ${'insignia' in t && t.insignia ? specimenTag({ title: 'Insignia', detail: 'de la casa', rot: 6, cordel: 40, cordelRot: -24, className: 'trago__insignia' }) : ''}
          </div>
          <div class="trago__texto">
            <p class="rotulo trago__momento"><span class="numeral">${ROMANOS[i]}</span> · ${t.momento}</p>
            <h3 id="trago-${t.id}" class="trago__nombre">${t.nombre}</h3>
            <p class="trago__descripcion">${t.descripcion}</p>
            <span class="filete" aria-hidden="true"></span>
            <p class="trago__ingredientes">${t.ingredientes.join(' · ')}</p>
            <p class="rotulo trago__copa">${t.copa}</p>
          </div>
        </article>`).join('')}
        <div class="carta__colofon">
          <p class="carta__pie">${c.pie.replace('{abv}', String(producto.abv).replace('.', ','))}</p>
        </div>
      </div>
    </div>
  </section>`;
}

export function initCocteles(): void {
  const root = document.getElementById('cocteles')!;
  const riel = root.querySelector<HTMLElement>('.carta__riel')!;
  const tragos = [...root.querySelectorAll<HTMLElement>('.trago')];
  const nums = [...root.querySelectorAll<HTMLButtonElement>('.carta__num')];

  // Láminas: se dibujan al asomar en el riel (una sola vez); en lectura quedan dibujadas
  const dibujos = new Map<Element, gsap.core.Timeline>();
  tragos.forEach((t) => {
    const svg = t.querySelector<SVGSVGElement>('.cristal-svg')!;
    dibujos.set(t, drawTimeline(svg, { duration: 2.2 }));
  });
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      dibujos.get(e.target)?.play();
      io.unobserve(e.target);
    });
  }, { threshold: 0.35 });
  tragos.forEach((t) => io.observe(t));

  // Índice: el número activo sigue la página más visible del riel
  const inicio = (el: HTMLElement): number => el.offsetLeft - (riel.firstElementChild as HTMLElement).offsetLeft;
  const actual = (): number => {
    const x = riel.scrollLeft;
    let mejor = 0;
    tragos.forEach((t, i) => { if (Math.abs(inicio(t) - x) < Math.abs(inicio(tragos[mejor]) - x)) mejor = i; });
    return mejor;
  };
  const marcar = (): void => {
    const a = actual();
    nums.forEach((n, i) => n.toggleAttribute('aria-current', i === a));
  };
  riel.addEventListener('scroll', marcar, { passive: true });
  marcar();

  const ir = (i: number): void => {
    const destino = inicio(tragos[Math.max(0, Math.min(tragos.length - 1, i))]);
    if (motion.reduced) { riel.scrollTo({ left: destino }); return; }
    riel.classList.add('es-guiado');
    gsap.to(riel, { scrollLeft: destino, duration: 0.9, ease: 'power3.out', overwrite: true, onComplete: () => riel.classList.remove('es-guiado') });
  };
  nums.forEach((n, i) => n.addEventListener('click', () => ir(i)));
  root.querySelectorAll<HTMLButtonElement>('.carta__flecha').forEach((b) => b.addEventListener('click', () => ir(actual() + Number(b.dataset.dir))));

  if (motion.reduced) {
    root.classList.add('cocteles--lineal');
    return;
  }

  revealLines(root.querySelector<HTMLElement>('.carta__titulo')!);
  gsap.from(tragos, {
    y: 50, opacity: 0, rotate: (i: number) => [-4, 3, -2, 4][i], duration: 1.2, ease: 'power3.out', stagger: 0.12,
    scrollTrigger: { trigger: riel, start: 'top 80%', once: true },
  });

  // Arrastre con el ratón (en táctil el desplazamiento es nativo) + inercia hasta la página más cercana
  let arrastrando = false, x0 = 0, s0 = 0, ultX = 0, ultT = 0, vel = 0, movido = false;
  riel.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    arrastrando = true; movido = false;
    x0 = ultX = e.clientX; s0 = riel.scrollLeft; ultT = performance.now(); vel = 0;
    gsap.killTweensOf(riel);
    riel.classList.add('es-arrastrando');
  });
  window.addEventListener('pointermove', (e) => {
    if (!arrastrando) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) movido = true;
    riel.scrollLeft = s0 - dx;
    const ahora = performance.now();
    vel = (e.clientX - ultX) / Math.max(1, ahora - ultT);
    ultX = e.clientX; ultT = ahora;
  });
  window.addEventListener('pointerup', () => {
    if (!arrastrando) return;
    arrastrando = false;
    riel.classList.remove('es-arrastrando');
    // proyección inercial y ajuste a la página más cercana
    const proyectado = riel.scrollLeft - vel * 240;
    let mejor = 0;
    tragos.forEach((t, i) => { if (Math.abs(inicio(t) - proyectado) < Math.abs(inicio(tragos[mejor]) - proyectado)) mejor = i; });
    const fin = riel.scrollWidth - riel.clientWidth;
    const destino = proyectado > inicio(tragos[tragos.length - 1]) + 40 ? fin : inicio(tragos[mejor]);
    riel.classList.add('es-guiado');
    gsap.to(riel, { scrollLeft: Math.min(fin, destino), duration: 1, ease: 'power3.out', onComplete: () => riel.classList.remove('es-guiado') });
  });
  // un arrastre no debe convertirse en clic
  riel.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  riel.addEventListener('dragstart', (e) => e.preventDefault());

  // Inclinación de la foto con el puntero (como levantar una copia de papel por una esquina)
  if (motion.finePointer) {
    tragos.forEach((t) => {
      const copia = t.querySelector<HTMLElement>('.trago__copia')!;
      const rx = gsap.quickTo(copia, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(copia, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      gsap.set(copia, { transformPerspective: 900 });
      t.addEventListener('pointermove', (e) => {
        if (arrastrando) return;
        const r = copia.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width - 0.5, v = (e.clientY - r.top) / r.height - 0.5;
        rx(gsap.utils.clamp(-9, 9, -v * 14));
        ry(gsap.utils.clamp(-9, 9, u * 16));
        copia.style.setProperty('--luz-x', `${50 + u * 80}%`);
        copia.style.setProperty('--luz-y', `${50 + v * 80}%`);
      });
      t.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }
}
