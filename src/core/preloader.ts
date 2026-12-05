// Preloader «Herborizando…»: el pliego se abre, el wordmark se escribe, contador en «Fig.» romano.
// Carga real de assets críticos (fuentes + texturas), mínimo ~1,2 s y máximo 6 s.
// Incluye la verificación de mayoría de edad (decisión del dueño, Fase 0).
import wordmark from '../assets/svg/wordmark.svg?raw';
import es from '../content/es.json';
import { gsap } from './scroll';
import { motion } from './reduced-motion';
import { roman } from './motion';
import { pill } from '../components/pill';

const EDAD_KEY = 'berkana-mayor-de-edad';
const MIN_MS = 1200; // mínimo con movimiento reducido
const MIN_MS_ANIMADO = 2900; // deja terminar el despliegue y la escritura del wordmark
const MAX_MS = 6000;

function readAge(): boolean {
  try { return localStorage.getItem(EDAD_KEY) === 'si'; } catch { return false; }
}
function saveAge(): void {
  try { localStorage.setItem(EDAD_KEY, 'si'); } catch { /* almacenamiento bloqueado: se pregunta de nuevo la próxima vez */ }
}

function preloadImage(src: string): Promise<void> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = src;
  });
}

interface PreloaderOpts {
  /**
   * Se llama en el mismo instante en que el pliego empieza a levantarse, antes de pintar la página:
   * la portada fija ahí sus estados iniciales, así nunca se ve «ya cargada» bajo el preloader.
   */
  alSalir?: () => void;
}

export function initPreloader(criticalImages: string[], { alSalir }: PreloaderOpts = {}): Promise<void> {
  const root = document.getElementById('preloader')!;
  const p = es.preloader;
  const yaVerificado = readAge();

  root.innerHTML = `
    <div class="preloader__hoja">
      <div class="preloader__wordmark" aria-hidden="true">${wordmark.replace('<svg', '<svg focusable="false"')}</div>
      <p class="rotulo preloader__estado" role="status" aria-live="polite">${p.estado}</p>
      <p class="preloader__contador numeral" aria-hidden="true">Fig. <span>I</span></p>
      <div class="preloader__acciones" hidden>
        ${yaVerificado ? '' : `<p class="preloader__pregunta">${p.edadPregunta}</p>`}
        <div class="preloader__botones">
          ${pill({ text: yaVerificado ? 'Entrar al herbario' : p.edadSi, icon: 'hoja', attrs: 'data-entrar' })}
          ${yaVerificado ? '' : pill({ text: p.edadNo, icon: 'cerrar', variant: 'fantasma', attrs: 'data-no' })}
        </div>
        ${yaVerificado ? '' : `<p class="preloader__aviso rotulo">${p.edadAviso}</p>`}
        <p class="preloader__rechazo" hidden>${p.edadRechazo}</p>
      </div>
    </div>`;

  const hoja = root.querySelector<HTMLElement>('.preloader__hoja')!;
  const counter = root.querySelector<HTMLElement>('.preloader__contador span')!;
  const estado = root.querySelector<HTMLElement>('.preloader__estado')!;
  const acciones = root.querySelector<HTMLElement>('.preloader__acciones')!;
  const svg = root.querySelector<SVGSVGElement>('.preloader__wordmark svg')!;

  // Escritura del wordmark: una máscara con borde suave avanza de izquierda a derecha
  const vb = svg.viewBox.baseVal;
  svg.insertAdjacentHTML('afterbegin', `<defs>
    <linearGradient id="pl-g" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="pl-m" maskUnits="userSpaceOnUse" x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}"><rect id="pl-r" x="${vb.x - vb.width * 1.2}" y="${vb.y}" width="${vb.width * 1.2}" height="${vb.height}" fill="url(#pl-g)"/></mask></defs>`);
  svg.querySelector('g')!.setAttribute('mask', 'url(#pl-m)');
  const rect = svg.querySelector<SVGRectElement>('#pl-r')!;

  const tl = gsap.timeline();
  if (motion.reduced) {
    rect.setAttribute('x', String(vb.x));
  } else {
    tl.from(hoja, { scaleY: 0.04, duration: 0.9, ease: 'expo.inOut' })
      .to(rect, { attr: { x: vb.x }, duration: 2.2, ease: 'power2.inOut' }, '-=0.2');
  }

  // Carga real
  const tasks: Promise<unknown>[] = [document.fonts.ready, ...criticalImages.map(preloadImage)];
  const total = tasks.length;
  let done = 0;
  const step = (): void => {
    done++;
    counter.textContent = roman(Math.max(1, Math.round((done / total) * 12)));
  };
  tasks.forEach((t) => t.then(step));
  const started = performance.now();
  const loaded = Promise.race([
    Promise.all(tasks),
    new Promise((r) => setTimeout(r, MAX_MS)),
  ]).then(() => new Promise((r) => setTimeout(r, Math.max(0, (motion.reduced ? MIN_MS : MIN_MS_ANIMADO) - (performance.now() - started)))));

  return new Promise((resolve) => {
    loaded.then(() => {
      counter.textContent = 'XII';
      estado.textContent = p.listo;
      acciones.hidden = false;
      if (!motion.reduced) gsap.from(acciones, { y: 16, opacity: 0, duration: 0.7, ease: 'power3.out' });
      const entrar = acciones.querySelector<HTMLButtonElement>('[data-entrar]')!;
      entrar.focus({ preventScroll: true });

      acciones.querySelector('[data-no]')?.addEventListener('click', () => {
        acciones.querySelector<HTMLElement>('.preloader__rechazo')!.hidden = false;
        acciones.querySelector<HTMLElement>('.preloader__botones')!.hidden = true;
        acciones.querySelector<HTMLElement>('.preloader__pregunta')!.hidden = true;
      });

      entrar.addEventListener('click', () => {
        saveAge();
        const exit = gsap.timeline({
          onComplete: () => {
            root.remove();
            resolve();
          },
        });
        document.documentElement.classList.remove('cargando');
        alSalir?.();
        if (motion.reduced) {
          exit.to(root, { opacity: 0, duration: 0.4 });
        } else {
          // El pliego se levanta como una página
          exit.to(hoja, { y: -30, duration: 0.3, ease: 'power2.in' })
            .to(root, { rotateX: 78, yPercent: -8, opacity: 0, transformOrigin: '50% 0%', duration: 1.1, ease: 'power3.inOut' }, '-=0.1');
        }
      }, { once: true });
    });
  });
}
