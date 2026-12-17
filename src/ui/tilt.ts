import { useEffect, type RefObject } from 'react';

/**
 * Efecto 3D: escribe --tx y --ty (de -1 a 1) en el elemento según la inclinación del móvil.
 * Si no hay sensor (o no hay permiso), sigue al dedo o al ratón sobre la tarjeta.
 * Con "reducir movimiento" activado no hace nada.
 */

export const MOTION_KEY = 'autoswipe:motion';

type IOSOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/** true en iPhone/iPad: el sensor necesita que la persona dé permiso con un botón. */
export function motionPermissionNeeded(): boolean {
  return typeof DeviceOrientationEvent !== 'undefined' && typeof (DeviceOrientationEvent as IOSOrientation).requestPermission === 'function';
}

/** Pide permiso para el sensor de movimiento (hay que llamarlo desde un toque en un botón). */
export async function requestMotionPermission(storage?: Storage): Promise<boolean> {
  try {
    const ask = (DeviceOrientationEvent as IOSOrientation).requestPermission;
    const ok = ask ? (await ask()) === 'granted' : true;
    storage?.setItem(MOTION_KEY, ok ? 'granted' : 'denied');
    return ok;
  } catch {
    storage?.setItem(MOTION_KEY, 'denied');
    return false;
  }
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Señal global: true en cuanto llega algún dato del sensor (para la pantalla de Perfil). */
export const motionState = { gyroActive: false };

export function useTilt(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el || prefersReducedMotion()) return;

    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;
    let baseBeta: number | null = null;
    let gyro = false;

    const loop = () => {
      cur.x += (target.x - cur.x) * 0.14;
      cur.y += (target.y - cur.y) * 0.14;
      el.style.setProperty('--tx', cur.x.toFixed(3));
      el.style.setProperty('--ty', cur.y.toFixed(3));
      el.style.setProperty('--tilt', Math.min(1, Math.hypot(cur.x, cur.y)).toFixed(3));
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.002 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    // --- sensor del móvil ---
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      gyro = true;
      motionState.gyroActive = true;
      // la posición "normal" en la que sujetas el móvil se recalcula poco a poco
      baseBeta = baseBeta == null ? e.beta : baseBeta + (e.beta - baseBeta) * 0.02;
      target.x = clamp(e.gamma / 22);
      target.y = clamp((e.beta - baseBeta) / 22);
      kick();
    };

    // --- dedo / ratón (si no hay sensor) ---
    const onPointer = (e: PointerEvent) => {
      if (gyro) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      target.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      target.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
      kick();
    };
    const onLeave = () => {
      if (gyro) return;
      target.x = 0;
      target.y = 0;
      kick();
    };

    window.addEventListener('deviceorientation', onOrient);
    el.addEventListener('pointermove', onPointer);
    el.addEventListener('pointerdown', onPointer);
    el.addEventListener('pointerup', onLeave);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointercancel', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('deviceorientation', onOrient);
      el.removeEventListener('pointermove', onPointer);
      el.removeEventListener('pointerdown', onPointer);
      el.removeEventListener('pointerup', onLeave);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointercancel', onLeave);
      el.style.removeProperty('--tx');
      el.style.removeProperty('--ty');
      el.style.removeProperty('--tilt');
    };
  }, [ref, active]);
}
