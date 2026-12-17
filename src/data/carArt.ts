import type { Body } from '../types';

/** Dibujo sencillo de un coche (SVG) para los coches de ejemplo. No es una foto real. */
const SHAPES: Record<Body, { belt: number; a: number; b: number; roof: number; c: number; d: number; open?: boolean }> = {
  Utilitario: { belt: 136, a: 125, b: 168, roof: 88, c: 280, d: 322 },
  Compacto: { belt: 135, a: 120, b: 165, roof: 84, c: 292, d: 336 },
  Berlina: { belt: 138, a: 125, b: 175, roof: 90, c: 262, d: 318 },
  Familiar: { belt: 136, a: 125, b: 170, roof: 88, c: 322, d: 348 },
  SUV: { belt: 128, a: 118, b: 155, roof: 70, c: 316, d: 342 },
  Descapotable: { belt: 140, a: 150, b: 172, roof: 104, c: 176, d: 186, open: true },
};

export function carSvg(color: string, body: Body): string {
  const s = SHAPES[body];
  const outline = `M30 172 L30 ${s.belt} Q32 ${s.belt - 14} 52 ${s.belt - 16} L${s.a} ${s.belt - 20} L${s.b} ${s.roof} L${s.c} ${s.roof} L${s.d} ${s.belt - 18} L352 ${s.belt - 12} Q370 ${s.belt - 8} 370 ${s.belt + 8} L370 172 Z`;
  const glass = s.open
    ? ''
    : `<path d="M${s.a + 14} ${s.belt - 20} L${s.b + 6} ${s.roof + 9} L${s.c - 4} ${s.roof + 9} L${s.d - 16} ${s.belt - 20} Z" fill="#cfe0ea" opacity=".9"/>`;
  const wheel = (x: number) =>
    `<circle cx="${x}" cy="172" r="28" fill="#1b1b1b"/><circle cx="${x}" cy="172" r="12" fill="#bdbdbd"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -170 460 540">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#efe9dc"/><stop offset=".75" stop-color="#d9d1bf"/></linearGradient></defs>
<rect x="-300" y="-400" width="1000" height="1000" fill="url(#g)"/>
<ellipse cx="200" cy="202" rx="175" ry="10" fill="#000" opacity=".12"/>
<path d="${outline}" fill="${color}"/>
${glass}
<rect x="40" y="${s.belt + 4}" width="320" height="5" fill="#000" opacity=".12"/>
${wheel(100)}${wheel(300)}
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
