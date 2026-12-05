// Preferencia de movimiento reducido + detección de dispositivos débiles.
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

export const motion = {
  get reduced(): boolean {
    return mq.matches || document.documentElement.classList.contains('modo-lectura');
  },
  /** Dispositivo con poca memoria/CPU o ahorro de datos: se aligeran las capas de textura. */
  get weak(): boolean {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    return (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (navigator.hardwareConcurrency ?? 8) <= 2 || nav.connection?.saveData === true;
  },
  /** Puntero fino con hover (desktop): habilita lupa e inclinaciones. */
  get finePointer(): boolean {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  },
  onChange(cb: (reduced: boolean) => void): void {
    mq.addEventListener('change', () => cb(motion.reduced));
  },
};

export function applyEnvironmentClasses(): void {
  const html = document.documentElement;
  html.classList.toggle('movimiento-reducido', motion.reduced);
  html.classList.toggle('textura-ligera', motion.weak);
  motion.onChange((r) => html.classList.toggle('movimiento-reducido', r));
}
