import { useLayoutEffect, useRef } from 'react';
import type { Car } from '../types';
import { CarFace } from './CarFace';
import { prefersReducedMotion } from '../ui/tilt';

/**
 * Abanico de tarjetas detrás de la principal, asomando por los dos lados.
 * Cada coche se queda siempre en el mismo lado; al pasar de coche, los de detrás
 * avanzan un puesto (la transición la hace el CSS al cambiar --depth).
 */
export function Fan({ upcoming, sideOf }: { upcoming: Car[]; sideOf: (c: Car) => 1 | -1 }) {
  const depthBySide = { 1: 0, [-1]: 0 } as Record<number, number>;
  const items = upcoming.map((car) => {
    const side = sideOf(car);
    depthBySide[side] += 1;
    return { car, side, depth: depthBySide[side] };
  });
  return (
    <div className="fan" aria-hidden="true">
      {items
        .filter((it) => it.depth <= 2)
        .map(({ car, side, depth }) => (
          <div
            key={car.id}
            className="fan-card"
            style={{ ['--side' as string]: side, ['--depth' as string]: depth, zIndex: 10 - depth }}
          >
            <CarFace car={car} decorative />
          </div>
        ))}
    </div>
  );
}

/**
 * Fila de miniaturas: la actual resaltada y el resto atenuadas.
 * Al avanzar, las miniaturas se deslizan a su sitio nuevo (técnica FLIP).
 */
export function Thumbs({ cars, currentId }: { cars: Car[]; currentId: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prev = useRef(new Map<string, number>());
  const index = Math.max(0, cars.findIndex((c) => c.id === currentId));

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const reduced = prefersReducedMotion();
    const now = new Map<string, number>();
    track.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => {
      const id = el.dataset.id!;
      const x = el.getBoundingClientRect().left;
      now.set(id, x);
      const before = prev.current.get(id);
      if (reduced || before == null || before === x) return;
      el.style.transition = 'none';
      el.style.transform = `translateX(${before - x}px)`;
      requestAnimationFrame(() => {
        el.style.transition = '';
        el.style.transform = '';
      });
    });
    prev.current = now;
  });

  return (
    <div className="thumbs" aria-hidden="true">
      <div className="thumbs-track" ref={trackRef} style={{ ['--i' as string]: index }}>
        {cars.map((c) => (
          <div key={c.id} data-id={c.id} className={`thumb ${c.id === currentId ? 'on' : ''}`}>
            <img src={c.photo} alt="" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
