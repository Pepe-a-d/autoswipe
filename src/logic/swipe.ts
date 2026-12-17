import type { SwipeDirection } from '../types';
import { COMMIT_AT, dragProgress } from './wave';

/** Dirección según hacia dónde va el dedo: derecha = me gusta, izquierda = descartar. */
export const directionOf = (dx: number): SwipeDirection => (dx >= 0 ? 'like' : 'nope');

/**
 * Decide qué pasa al soltar la tarjeta.
 * Solo se guarda si la ola pasó de la mitad; si no, vuelve atrás y no se guarda nada.
 */
export function decideSwipe(dx: number, width = 360): SwipeDirection | null {
  return dragProgress(dx, width) >= COMMIT_AT ? directionOf(dx) : null;
}
