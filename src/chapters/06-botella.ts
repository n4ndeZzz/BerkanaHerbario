// Capítulo VI — La botella (3D interactivo). Three.js se descarga solo cuando el capítulo se acerca
// al viewport y el render se pausa fuera de pantalla. Sin WebGL queda la lámina grabada de la botella.
import es from '../content/es.json';
import producto from '../content/producto.json';
import { motion } from '../core/reduced-motion';
import { revealLines } from '../core/motion';
import { specimenTag } from '../components/tag';
import { laminaBotella } from '../illustrations/proceso';
import type { Botella3D } from '../three/botella-escena';

const datos = (t: string): string => t
  .replace('{abv}', String(producto.abv).replace('.', ','))
  .replace('{ml}', String(producto.volumenMl))
  .replace('{lote}', producto.lote);

export function renderBotella(): string {
  const c = es.botella;
  return `
  <section id="botella" class="capitulo botella pliego papel--ambar" data-manchas="0.9" aria-labelledby="botella-titulo">
    <div class="botella__rejilla">
      <header class="botella__texto">
        <p class="rotulo botella__rotulo">${c.rotulo}</p>
        <h2 id="botella-titulo" class="botella__titulo">${c.titulo}</h2>
        <p class="botella__entrada">${c.entrada}</p>
        <dl class="botella__ficha">
          ${c.ficha.map(([k, v]) => `<div><dt class="rotulo">${k}</dt><dd>${datos(v)}</dd></div>`).join('')}
        </dl>
        <div class="botella__vistas" role="group" aria-label="Vistas de la botella">
          <button type="button" class="botella__vista" data-vista="frente">${c.frente}</button>
          <button type="button" class="botella__vista" data-vista="trasera">${c.trasera}</button>
        </div>
        <p class="pie botella__pista"><span class="solo-fino">${c.instruccionFina}</span><span class="solo-tactil">${c.instruccionTactil}</span></p>
      </header>

      <figure class="botella__escenario">
        <canvas class="botella__lienzo" tabindex="0" role="img" aria-label="${c.lienzo}"></canvas>
        <div class="botella__rotulos" aria-hidden="true">
          ${c.rotulos.map((r, i) => `<div class="botella__rotulo-3d${r.id === 'liquido' ? ' botella__rotulo-3d--izq' : ''}" data-ancla="${r.id}"><span class="botella__hilo"></span>${specimenTag({ title: datos(r.titulo), detail: datos(r.detalle), rot: [-4, 3, -2, 4][i], cordel: 0, cordelRot: 0 })}</div>`).join('')}
        </div>
        <div class="botella__alternativa">${laminaBotella(c.sinWebgl)}</div>
        <p class="pie botella__estado" aria-live="polite">${c.cargando}</p>
        <figcaption class="pie"><span class="fig">Ejemplar</span> — Berkana, ${producto.volumenMl} ml. Proporciones estimadas a partir de fotografías.</figcaption>
      </figure>
    </div>
  </section>`;
}

function hayWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function initBotella(): void {
  const root = document.getElementById('botella')!;
  const escenario = root.querySelector<HTMLElement>('.botella__escenario')!;
  const lienzo = root.querySelector<HTMLCanvasElement>('.botella__lienzo')!;
  const estado = root.querySelector<HTMLElement>('.botella__estado')!;
  const rotulos = new Map([...root.querySelectorAll<HTMLElement>('.botella__rotulo-3d')].map((el) => [el.dataset.ancla!, el]));
  if (!motion.reduced) revealLines(root.querySelector<HTMLElement>('.botella__titulo')!);

  if (!hayWebGL()) { root.classList.add('botella--sin-3d'); estado.textContent = es.botella.sinWebgl; return; }

  let escena: Botella3D | null = null;
  let cargando = false;
  const montar = async (): Promise<void> => {
    if (cargando) return;
    cargando = true;
    try {
      const { crearBotella } = await import('../three/botella-escena');
      escena = await crearBotella(lienzo, {
        base: import.meta.env.BASE_URL,
        reducido: motion.reduced,
        movil: !motion.finePointer || window.innerWidth < 861,
        alPrimerCuadro: () => { root.classList.add('botella--lista'); estado.textContent = ''; },
        alCambiarAnclas: (lista) => {
          for (const a of lista) {
            const el = rotulos.get(a.id);
            if (!el) continue;
            el.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`;
            el.classList.toggle('es-visible', a.visible);
          }
        },
      });
      visibilidad.observe(escenario);
    } catch (err) {
      console.warn('[botella] sin 3D:', err);
      root.classList.add('botella--sin-3d');
      estado.textContent = es.botella.sinWebgl;
    }
  };

  // carga diferida: cuando el capítulo está a ~un viewport de distancia
  const cerca = new IntersectionObserver((ent) => {
    if (ent.some((e) => e.isIntersecting)) { cerca.disconnect(); void montar(); }
  }, { rootMargin: '100% 0px' });
  cerca.observe(root);

  // pausa del render fuera de pantalla
  const visibilidad = new IntersectionObserver((ent) => escena?.pausar(!ent[0].isIntersecting), { threshold: 0 });

  root.querySelectorAll<HTMLButtonElement>('.botella__vista').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.vista === 'trasera') escena?.trasera(); else escena?.frente();
  }));

  // teclado: flechas giran, +/- acercan, F/T vistas
  lienzo.addEventListener('keydown', (e) => {
    if (!escena) return;
    const k = e.key;
    if (k === 'ArrowLeft') escena.girar(-0.25);
    else if (k === 'ArrowRight') escena.girar(0.25);
    else if (k === '+' || k === '=') escena.zoom(-0.1);
    else if (k === '-') escena.zoom(0.1);
    else if (k === 'f' || k === 'F' || k === 'Home') escena.frente();
    else if (k === 't' || k === 'T') escena.trasera();
    else return;
    e.preventDefault();
  });
  // con el lienzo enfocado, Lenis no debe robar la rueda (la usa el zoom)
  lienzo.addEventListener('focus', () => lienzo.setAttribute('data-lenis-prevent', ''));
  lienzo.addEventListener('blur', () => lienzo.removeAttribute('data-lenis-prevent'));
}
