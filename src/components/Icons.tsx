/**
 * Iconos de la app: una sola familia, trazo de 2 px, esquinas redondeadas, 24×24.
 * Son decorativos (aria-hidden): el botón que los lleva tiene siempre su texto o su aria-label.
 */
type P = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Dos tarjetas en abanico: la pestaña de deslizar. */
export const IconCards = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="7" y="4" width="11" height="15" rx="2.5" />
    <path d="M4.6 7.4 3.5 16a2 2 0 0 0 1.7 2.2l2.3.3" />
  </svg>
);

export const IconHeart = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);

export const IconSliders = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
);

export const IconUser = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5" />
  </svg>
);

export const IconX = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/** Flecha hacia fuera: abre el anuncio en AutoScout24. */
export const IconOut = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

export const IconRetry = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M20 12a8 8 0 1 1-2.3-5.7" />
    <path d="M20 4v4h-4" />
  </svg>
);

export const IconWifiOff = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4.2-2.5M14.8 10.4A10 10 0 0 1 19 12.9M2 9.3a15 15 0 0 1 3.9-2.6M10.7 5.1A15 15 0 0 1 22 9.3" />
    <circle cx="12" cy="20" r=".6" fill="currentColor" />
  </svg>
);
