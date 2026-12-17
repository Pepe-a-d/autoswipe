import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type PointerEvent } from 'react';
import type { Car, SwipeDirection } from '../types';
import type { PersonState } from '../logic/store';
import { rankCars } from '../logic/taste';
import { decideSwipe, directionOf } from '../logic/swipe';
import { animate, dragProgress, easeInOutCubic, easeOutBack, easeOutCubic, wavePath } from '../logic/wave';
import { CarFace } from './CarFace';
import { Fan, Thumbs } from './Stack';
import { WORDS } from '../ui/words';
import { IconCards, IconHeart, IconSliders, IconX } from './Icons';
import { prefersReducedMotion as reducedMotion, useTilt } from '../ui/tilt';

interface Props {
  cars: Car[] | null; // null = cargando
  person: PersonState;
  onSwipe: (car: Car, dir: SwipeDirection) => void;
  onResetSeen: () => void;
  onOpenFilters: () => void;
}

export function Deck({ cars, person, onSwipe, onResetSeen, onOpenFilters }: Props) {
  const remaining = useMemo(() => {
    if (!cars) return [];
    const seen = new Set(person.seen);
    return rankCars(
      cars.filter((c) => !seen.has(c.id)),
      person.taste,
    );
  }, [cars, person.seen, person.taste]);

  const top = remaining[0];
  const next = remaining[1];

  // Todo lo que se mueve va por referencias y estilos directos (sin re-render de React)
  // para que vaya fluido en el móvil.
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const s = useRef({
    dir: 'like' as SwipeDirection,
    t: 0,
    cy: 240,
    w: 360,
    h: 480,
    busy: false,
    drag: null as null | { x0: number; top: number },
    raf: 0,
    pending: null as null | { dx: number; y: number },
    stop: null as null | (() => void),
  });
  useTilt(cardRef, !!top);

  // Abanico: cada coche asoma siempre por el mismo lado (según su puesto en la lista original)
  const order = useMemo(() => new Map((cars ?? []).map((c, i) => [c.id, i])), [cars]);
  const sideOf = useCallback((c: Car) => ((order.get(c.id) ?? 0) % 2 ? 1 : -1) as 1 | -1, [order]);

  // Miniaturas: los 2 últimos vistos, el actual y los 5 siguientes
  const thumbs = useMemo(() => {
    if (!cars) return [];
    const byId = new Map(cars.map((c) => [c.id, c]));
    const past = person.seen
      .slice(-2)
      .map((id) => byId.get(id))
      .filter((c): c is Car => !!c);
    return [...past, ...remaining.slice(0, 6)];
  }, [cars, person.seen, remaining]);

  const latest = useRef({ top, onSwipe });
  latest.current = { top, onSwipe };

  const paint = useCallback((dir: SwipeDirection, t: number) => {
    const st = s.current;
    st.dir = dir;
    st.t = t;
    const shown = Math.max(0, t);
    const root = rootRef.current;
    const wave = waveRef.current;
    if (!root || !wave) return;
    root.style.setProperty('--like', dir === 'like' ? shown.toFixed(3) : '0');
    root.style.setProperty('--nope', dir === 'nope' ? shown.toFixed(3) : '0');
    root.dataset.dir = shown > 0 ? dir : '';
    if (reducedMotion()) {
      // Reducir movimiento: fundido simple, sin ola
      wave.style.clipPath = 'none';
      wave.style.opacity = String(shown);
      edgeRef.current?.setAttribute('d', '');
      return;
    }
    const { fill, edge } = wavePath(dir, shown, st.cy, st.w, st.h);
    wave.style.opacity = '1';
    wave.style.clipPath = `path('${fill}')`;
    edgeRef.current?.setAttribute('d', edge);
    // rebote: si la ola se pasa al volver, la tarjeta da un pequeño empujón
    if (faceRef.current)
      faceRef.current.style.transform = t < 0 ? `translateX(${(dir === 'like' ? 1 : -1) * t * 120}px)` : '';
  }, []);

  const measure = () => {
    const el = cardRef.current;
    const rect = el?.getBoundingClientRect();
    const st = s.current;
    st.w = rect && rect.width > 0 ? rect.width : 360;
    st.h = rect && rect.height > 0 ? rect.height : 480;
    return rect && rect.height > 0 ? rect.top : 0;
  };

  const finishBack = useCallback(() => {
    const st = s.current;
    st.stop?.();
    const reduced = reducedMotion();
    st.stop = animate(
      st.t,
      0,
      reduced ? 140 : 520,
      reduced ? easeOutCubic : easeOutBack,
      (v) => paint(st.dir, v),
      () => {
        paint(st.dir, 0);
        st.busy = false;
        st.stop = null;
      },
    );
  }, [paint]);

  const commit = useCallback(
    (dir: SwipeDirection, ms: number, ease: (x: number) => number) => {
      const st = s.current;
      const car = latest.current.top;
      if (!car) return;
      st.busy = true;
      st.stop?.();
      const reduced = reducedMotion();
      st.stop = animate(
        st.t,
        1,
        reduced ? 160 : ms,
        ease,
        (v) => paint(dir, v),
        () => {
          st.stop = null;
          // Se guarda el gusto/descarte. Cuando React pinte el coche siguiente, se limpia la ola.
          latest.current.onSwipe(car, dir);
        },
      );
    },
    [paint],
  );

  /** Lo que hacen los botones y las flechas del teclado: la misma ola que con el dedo. */
  const trigger = useCallback(
    (dir: SwipeDirection) => {
      const st = s.current;
      if (st.busy || st.drag || !latest.current.top) return;
      measure();
      st.cy = st.h * 0.42;
      st.t = 0;
      commit(dir, 620, easeInOutCubic);
    },
    [commit],
  );

  // Coche nuevo arriba → la ola ya lo cubría entero; la quitamos antes de pintar (sin parpadeo).
  useLayoutEffect(() => {
    const st = s.current;
    st.stop?.();
    st.stop = null;
    st.busy = false;
    paint('like', 0);
  }, [top?.id, paint]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') trigger('like');
      if (e.key === 'ArrowLeft') trigger('nope');
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      s.current.stop?.();
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(s.current.raf);
    };
  }, [trigger]);

  // Precarga la foto del coche que vendrá después, para que la ola nunca descubra un hueco.
  useEffect(() => {
    const after = remaining[2];
    if (after && typeof Image !== 'undefined') new Image().src = after.photo;
  }, [remaining]);

  // ---------- dedo ----------
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (st.busy) return;
    const topY = measure();
    st.drag = { x0: e.clientX, top: topY };
    st.cy = e.clientY - topY || st.h / 2;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* no disponible en algunos navegadores ni en los tests */
    }
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.drag) return;
    st.pending = { dx: e.clientX - st.drag.x0, y: e.clientY - st.drag.top };
    if (st.raf) return;
    const flush = () => {
      st.raf = 0;
      const p = st.pending;
      if (!p || !st.drag) return;
      if (p.y) st.cy = p.y;
      paint(directionOf(p.dx), dragProgress(p.dx, st.w));
    };
    st.raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(flush) : 0;
    if (!st.raf) flush();
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.drag) return;
    const dx = e.clientX - st.drag.x0;
    st.drag = null;
    st.pending = null;
    const dir = decideSwipe(dx, st.w);
    if (dir) {
      st.t = dragProgress(dx, st.w);
      commit(dir, 300, easeOutCubic);
    } else {
      st.busy = true;
      st.t = dragProgress(dx, st.w);
      st.dir = directionOf(dx);
      finishBack();
    }
  };

  const cancel = () => {
    const st = s.current;
    if (!st.drag) return;
    st.drag = null;
    st.busy = true;
    finishBack();
  };

  if (!cars)
    return (
      <div className="deck deck-loading" role="status" aria-label="Cargando coches">
        <div className="stage">
          <div className="card card-skeleton" aria-hidden="true">
            <div className="photo" />
            <div className="card-body">
              <i className="sk sk-title" />
              <i className="sk sk-facts" />
              <i className="sk sk-place" />
            </div>
          </div>
        </div>
        <p className="loading-text">Cargando coches…</p>
      </div>
    );

  if (cars.length === 0)
    return (
      <div className="empty">
        <IconSliders className="empty-icon" />
        <h2>Ningún coche cumple tus filtros</h2>
        <p>Prueba a subir el precio máximo o a quitar alguna marca o zona.</p>
        <div className="empty-actions">
          <button className="btn" onClick={onOpenFilters}>
            Cambiar filtros
          </button>
        </div>
      </div>
    );

  if (!top)
    return (
      <div className="empty">
        <IconCards className="empty-icon" />
        <h2>Los has visto todos</h2>
        <p>Vuelve a repasar los que descartaste o cambia los filtros para ver otros.</p>
        <div className="empty-actions">
          <button className="btn" onClick={onResetSeen}>
            Repasar descartados
          </button>
          <button className="btn btn-ghost" onClick={onOpenFilters}>
            Cambiar filtros
          </button>
        </div>
      </div>
    );

  return (
    <div className="deck" ref={rootRef}>
      <h1 className="sr-only">Coches para deslizar</h1>
      <div className="stage">
        <Fan upcoming={remaining.slice(1, 5)} sideOf={sideOf} />
        <div
          ref={cardRef}
          className="card"
          data-testid="swipe-card"
          data-car-id={top.id}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={cancel}
        >
          <div className="face" ref={faceRef}>
            <CarFace car={top} withLink />
          </div>
          {/* La ola: el coche siguiente recortado con la forma de la ola */}
          <div className="wave" ref={waveRef} aria-hidden="true">
            {next ? (
              <CarFace car={next} />
            ) : (
              <div className="wave-end">
                <p>No quedan más coches</p>
              </div>
            )}
          </div>
          <svg className="wave-edge" aria-hidden="true">
            <path ref={edgeRef} d="" />
          </svg>
          <div className="glare" aria-hidden="true" />
          <div className="big-word big-like" aria-hidden="true">
            {WORDS.like}
          </div>
          <div className="big-word big-nope" aria-hidden="true">
            {WORDS.nope}
          </div>
        </div>
      </div>
      <Thumbs cars={thumbs} currentId={top.id} />
      <div className="actions">
        <button className="round round-nope" aria-label="Descartar" onClick={() => trigger('nope')}>
          <IconX />
        </button>
        <span className="remaining" aria-live="polite">
          <b>{remaining.length}</b> por ver
        </span>
        <button className="round round-like" aria-label="Me gusta" onClick={() => trigger('like')}>
          <IconHeart />
        </button>
      </div>
    </div>
  );
}
