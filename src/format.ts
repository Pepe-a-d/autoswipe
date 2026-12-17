const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const formatPrice = (n: number) => `${group(n)} €`;
export const formatKm = (n: number) => `${group(n)} km`;

export function autoscoutLabel(isExample: boolean, make: string) {
  return isExample ? `Buscar ${make} en AutoScout24` : 'Ver anuncio en AutoScout24';
}
