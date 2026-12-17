import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { SwipeDirection } from '../types';
import { COMMIT_AT, animate, dragProgress, easeInOutCubic, easeOutBack, easeOutCubic, wavePath } from '../logic/wave';
import { prefersReducedMotion } from '../ui/tilt';
import { WORDS } from '../ui/words';

/**
 * Bienvenida: 3 pantallas a color que solo salen la primera vez.
 * Se pasa de una a otra con la misma ola que los coches:
 * arrastra a la izquierda (o "Siguiente") y la ola entra por la derecha.
 */

export const WELCOME_KEY = 'autoswipe:welcome';

interface Page {
  title: string;
  text: string;
  bg: string;
  fg: string;
  art: ReactNode;
}

const ArtSwipe = () => (
  <svg viewBox="0 0 200 160" className="welcome-art" aria-hidden="true">
    <rect x="62" y="14" width="76" height="112" rx="12" fill="currentColor" opacity=".9" />
    <path d="M44 70 L22 70 M30 60 L20 70 L30 80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M156 70 L178 70 M170 60 L180 70 L170 80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
const ArtFilters = () => (
  <svg viewBox="0 0 200 160" className="welcome-art" aria-hidden="true">
    {[40, 80, 120].map((y, i) => (
      <g key={y}>
        <line x1="30" x2="170" y1={y} y2={y} stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity=".5" />
        <circle cx={[70, 130, 95][i]} cy={y} r="13" fill="currentColor" />
      </g>
    ))}
  </svg>
);
const ArtFavs = () => (
  <svg viewBox="0 0 200 160" className="welcome-art" aria-hidden="true">
    <path d="M100 138s-48-30-48-68a27 27 0 0 1 48-17 27 27 0 0 1 48 17c0 38-48 68-48 68z" fill="currentColor" />
  </svg>
);

const PAGES: Page[] = [
  {
    title: 'Desliza',
    text: `A la derecha, «${WORDS.like}». A la izquierda, «${WORDS.nope}». Si sueltas antes de la mitad, no cuenta.`,
    bg: '#e2a23b',
    fg: '#1c1b19',
    art: <ArtSwipe />,
  },
  {
    title: 'Filtra',
    text: 'Precio, marca, año, km, combustible y zona. Solo verás lo que buscas, ordenado según lo que te gusta.',
    bg: '#1f8a5b',
    fg: '#f7f4ee',
    art: <ArtFilters />,
  },
  {
    title: 'Guarda',
    text: 'Cada persona tiene su lista de favoritos. La flecha de la tarjeta abre el anuncio en AutoScout24.',
    bg: '#c8412f',
    fg: '#f7f4ee',
    art: <ArtFavs />,
  },
];

interface Props {
  onDone: () => void;
  motionNeeded: boolean;
  onRequestMotion: () => Promise<boolean>;
}

function PageView({ page, index }: { page: Page; index: number }) {
  return (
    <div className="welcome-page" style={{ background: page.bg, color: page.fg }}>
      <span className="welcome-step">
        {index + 1} / {PAGES.length}
      </span>
      {page.art}
      <h1>{page.title}</h1>
      <p>{page.text}</p>
    </div>
  );
}

export function Welcome({ onDone, motionNeeded, onRequestMotion }: Props) {
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [motion, setMotion] = useState<'idle' | 'ok' | 'no'>('idle');
  const boxRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const s = useRef({ t: 0, cy: 300, w: 375, h: 700, busy: false, x0: null as number | null, stop: null as null | (() => void) });

  const paint = useCallback(
    (to: number | null, t: number) => {
      const wave = waveRef.current;
      if (!wave) return;
      const st = s.current;
      st.t = t;
      const shown = Math.max(0, t);
      if (to == null || shown === 0) {
        wave.style.clipPath = "path('M0 0Z')";
        wave.style.opacity = '1';
        edgeRef.current?.setAttribute('d', '');
        return;
      }
      if (prefersReducedMotion()) {
        wave.style.clipPath = 'none';
        wave.style.opacity = String(shown);
        return;
      }
      // siguiente: la ola entra por la derecha; anterior: por la izquierda
      const dir: SwipeDirection = to > index ? 'nope' : 'like';
      const { fill, edge } = wavePath(dir, shown, st.cy, st.w, st.h);
      wave.style.opacity = '1';
      wave.style.clipPath = `path('${fill}')`;
      edgeRef.current?.setAttribute('d', edge);
    },
    [index],
  );

  const measure = () => {
    const r = boxRef.current?.getBoundingClientRect();
    const st = s.current;
    st.w = r && r.width ? r.width : 375;
    st.h = r && r.height ? r.height : 700;
    return r && r.height ? r.top : 0;
  };

  // al cambiar de pantalla, la ola ya cubría la nueva: se quita sin parpadeo
  useEffect(() => {
    paint(null, 0);
    s.current.busy = false;
  }, [index, paint]);

  const go = useCallback(
    (to: number, from = 0, ms = 640, ease = easeInOutCubic) => {
      const st = s.current;
      if (to < 0 || to >= PAGES.length) return;
      st.busy = true;
      setTarget(to);
      st.stop?.();
      st.stop = animate(from, 1, prefersReducedMotion() ? 180 : ms, ease, (v) => paint(to, v), () => {
        st.stop = null;
        setIndex(to);
        setTarget(null);
      });
    },
    [paint],
  );

  const next = () => {
    if (s.current.busy) return;
    measure();
    s.current.cy = s.current.h * 0.45;
    go(index + 1);
  };

  useEffect(() => () => s.current.stop?.(), []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (st.busy) return;
    const top = measure();
    st.x0 = e.clientX;
    st.cy = e.clientY - top || st.h / 2;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (st.x0 == null) return;
    const dx = e.clientX - st.x0;
    const to = dx < 0 ? index + 1 : index - 1;
    if (to < 0 || to >= PAGES.length) return paint(null, 0);
    if (to !== target) setTarget(to);
    paint(to, dragProgress(dx, st.w));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (st.x0 == null) return;
    const dx = e.clientX - st.x0;
    st.x0 = null;
    const to = dx < 0 ? index + 1 : index - 1;
    const p = dragProgress(dx, st.w);
    if (to < 0 || to >= PAGES.length || p === 0) return paint(null, 0);
    if (p >= COMMIT_AT) go(to, p, 320, easeOutCubic);
    else {
      st.busy = true;
      st.stop = animate(p, 0, 480, easeOutBack, (v) => paint(to, v), () => {
        paint(null, 0);
        setTarget(null);
        st.busy = false;
      });
    }
  };

  const last = index === PAGES.length - 1;

  return (
    <div className="welcome" ref={boxRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => paint(null, 0)}>
      <PageView page={PAGES[index]} index={index} />
      <div className="welcome-wave" ref={waveRef} aria-hidden="true">
        {target != null && <PageView page={PAGES[target]} index={target} />}
      </div>
      <svg className="wave-edge" aria-hidden="true">
        <path ref={edgeRef} d="" />
      </svg>
      <div className="welcome-actions" style={{ color: PAGES[index].fg }} onPointerDown={(e) => e.stopPropagation()}>
        {last && motionNeeded && motion !== 'ok' && (
          <button
            className="welcome-motion"
            onClick={async () => setMotion((await onRequestMotion()) ? 'ok' : 'no')}
          >
            {motion === 'no' ? 'Sin permiso: el efecto 3D seguirá a tu dedo' : 'Activar efecto 3D al inclinar el móvil'}
          </button>
        )}
        <div className="welcome-row">
          {!last && (
            <button className="welcome-skip" onClick={onDone}>
              Saltar
            </button>
          )}
          <span className="dots" aria-hidden="true">
            {PAGES.map((_, i) => (
              <i key={i} className={i === index ? 'on' : ''} />
            ))}
          </span>
          <button className="welcome-next" onClick={last ? onDone : next}>
            {last ? 'Empezar' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
