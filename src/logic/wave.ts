import type { SwipeDirection } from '../types';

/**
 * Geometría de la ola líquida.
 * - 'like'  (arrastrar a la derecha): la ola entra por la IZQUIERDA.
 * - 'nope'  (arrastrar a la izquierda): la ola entra por la DERECHA.
 * t va de 0 (nada) a 1 (la ola cubre toda la tarjeta). cy es la altura del dedo.
 */

/** Progreso del arrastre: 0 al empezar, 1 cuando el dedo recorre todo el ancho. */
export const dragProgress = (dx: number, width: number) => Math.min(1, Math.abs(dx) / Math.max(1, width));

/** Al soltar: se guarda solo si la ola pasó de la mitad. */
export const COMMIT_AT = 0.5;

const r = (n: number) => Math.round(n * 10) / 10;

export function wavePath(dir: SwipeDirection, t: number, cy: number, w: number, h: number): { fill: string; edge: string } {
  const p = Math.min(1, Math.max(0, t));
  if (p === 0) return { fill: 'M0 0Z', edge: '' };
  // La punta va un poco por delante del dedo; la base del borde la alcanza al final.
  const tip = Math.min(w, p * w * 1.25);
  const lag = Math.max(0, (p - 0.35) / 0.65);
  const base = w * lag * lag;
  const hh = h * (0.2 + 0.6 * p); // media altura del bulto
  const y = Math.min(h, Math.max(0, cy));
  // x se espeja cuando la ola entra por la derecha
  const X = (x: number) => r(dir === 'like' ? x : w - x);
  const Y = r;
  const curve =
    `L${X(base)} ${Y(y - hh)} ` +
    `C${X(base)} ${Y(y - hh * 0.45)} ${X(tip)} ${Y(y - hh * 0.5)} ${X(tip)} ${Y(y)} ` +
    `C${X(tip)} ${Y(y + hh * 0.5)} ${X(base)} ${Y(y + hh * 0.45)} ${X(base)} ${Y(y + hh)} `;
  const fill = `M${X(0)} 0 L${X(base)} 0 ${curve}L${X(base)} ${r(h)} L${X(0)} ${r(h)} Z`;
  const edge = `M${X(base)} -4 ${curve}L${X(base)} ${r(h + 4)}`;
  return { fill, edge };
}

// ---------- animación ----------
export const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
/** Vuelve atrás pasándose un poquito y recolocándose: el "rebote suave". */
export const easeOutBack = (x: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};

const frame = (cb: () => void) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => cb()) : (setTimeout(cb, 16) as unknown as number);
const cancelFrame = (id: number) =>
  typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id);

/** Anima un número de `from` a `to`. Devuelve una función para cancelar. */
export function animate(
  from: number,
  to: number,
  ms: number,
  ease: (x: number) => number,
  onFrame: (v: number) => void,
  onDone: () => void,
): () => void {
  const start = performance.now();
  let id = 0;
  let stopped = false;
  const step = () => {
    if (stopped) return;
    // se mide siempre con el mismo reloj (algunos navegadores pasan otro distinto a requestAnimationFrame)
    const now = performance.now();
    const k = ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
    onFrame(from + (to - from) * ease(k));
    if (k < 1) id = frame(step);
    else onDone();
  };
  id = frame(step);
  return () => {
    stopped = true;
    cancelFrame(id);
  };
}
