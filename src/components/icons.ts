// Íconos de línea para los discos de las píldoras (dibujados a mano, 24×24).
export const icons = {
  hoja: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14Z"/><path d="M5 19 13 11M9 15h3.5M11.5 12.5V9"/>',
  abeja: '<ellipse cx="12" cy="14" rx="4" ry="5.2"/><path d="M8.3 12.4h7.4M8.2 15.4h7.6M12 8.8V7"/><path d="M11.4 9.2C9 5 4.6 5.6 4.8 8.4c.2 2.4 3.6 2.6 6.4 1.6M12.6 9.2C15 5 19.4 5.6 19.2 8.4c-.2 2.4-3.6 2.6-6.4 1.6"/>',
  gota: '<path d="M12 3.5c3.2 4.4 5.6 7.6 5.6 10.7a5.6 5.6 0 0 1-11.2 0C6.4 11.1 8.8 7.9 12 3.5Z"/><path d="M9.4 14.6a2.7 2.7 0 0 0 2.4 2.6"/>',
  flecha: '<path d="M12 4v15M6 13l6 6 6-6"/>',
  flechaDer: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  telefono: '<path d="M6.6 3.8 9.2 4l1.2 4-2 1.3a10.6 10.6 0 0 0 6.3 6.3l1.3-2 4 1.2.2 2.6c0 .9-.8 1.7-1.7 1.6C10.7 18.5 5.5 13.3 5 6.5c0-.9.7-1.7 1.6-1.7Z"/>',
} as const;

export type IconName = keyof typeof icons;

export function icon(name: IconName, label?: string): string {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="icono" viewBox="0 0 24 24" ${a11y}>${icons[name]}</svg>`;
}
