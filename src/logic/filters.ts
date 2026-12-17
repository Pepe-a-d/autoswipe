import type { Car, Filters } from '../types';

export const emptyFilters = (): Filters => ({
  priceMin: null,
  priceMax: null,
  makes: [],
  yearMin: null,
  yearMax: null,
  kmMax: null,
  fuels: [],
  regions: [],
});

export function matchesFilters(car: Car, f: Filters): boolean {
  if (f.priceMin != null && car.price < f.priceMin) return false;
  if (f.priceMax != null && car.price > f.priceMax) return false;
  if (f.yearMin != null && car.year < f.yearMin) return false;
  if (f.yearMax != null && car.year > f.yearMax) return false;
  if (f.kmMax != null && car.km > f.kmMax) return false;
  if (f.makes.length && !f.makes.includes(car.make)) return false;
  if (f.fuels.length && !f.fuels.includes(car.fuel)) return false;
  if (f.regions.length && !f.regions.includes(car.region)) return false;
  return true;
}

export function applyFilters(cars: Car[], f: Filters): Car[] {
  return cars.filter((c) => matchesFilters(c, f));
}

/** Cuántos filtros hay activos (para el numerito de la pestaña). */
export function countActiveFilters(f: Filters): number {
  let n = 0;
  if (f.priceMin != null || f.priceMax != null) n++;
  if (f.yearMin != null || f.yearMax != null) n++;
  if (f.kmMax != null) n++;
  if (f.makes.length) n++;
  if (f.fuels.length) n++;
  if (f.regions.length) n++;
  return n;
}
