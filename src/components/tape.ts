// Cinta de herbario: tira de papel semitransparente con bordes dentados.
interface TapeOpts { rot?: number; width?: number; height?: number; style?: string }

export function tape({ rot = -3, width = 120, height = 30, style = '' }: TapeOpts = {}): string {
  return `<span class="cinta" aria-hidden="true" style="--cinta-rot:${rot}deg;--cinta-ancho:${width}px;--cinta-alto:${height}px;${style}"></span>`;
}

/** Envuelve una palabra para tacharla/resaltarla con cinta de lacre. */
export function strike(word: string): string {
  return `<span class="tachado">${word}</span>`;
}
