import type { Body, Car, Fuel } from '../types';
import { carSvg } from './carArt';

/**
 * COCHES DE EJEMPLO: inventados, no son anuncios reales.
 * Se generan siempre iguales (semilla fija) para que los tests sean estables.
 */

const MODELS: { make: string; model: string; body: Body; base: number; fuels: Fuel[] }[] = [
  { make: 'Seat', model: 'Ibiza', body: 'Utilitario', base: 18000, fuels: ['Gasolina', 'Diésel', 'GLP'] },
  { make: 'Seat', model: 'León', body: 'Compacto', base: 25000, fuels: ['Gasolina', 'Diésel', 'Híbrido'] },
  { make: 'Cupra', model: 'Formentor', body: 'SUV', base: 37000, fuels: ['Gasolina', 'Híbrido'] },
  { make: 'Volkswagen', model: 'Golf', body: 'Compacto', base: 29000, fuels: ['Gasolina', 'Diésel', 'Híbrido'] },
  { make: 'Volkswagen', model: 'Polo', body: 'Utilitario', base: 20000, fuels: ['Gasolina'] },
  { make: 'Volkswagen', model: 'T-Roc', body: 'SUV', base: 31000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'Toyota', model: 'Corolla', body: 'Compacto', base: 28000, fuels: ['Híbrido'] },
  { make: 'Toyota', model: 'Yaris', body: 'Utilitario', base: 20000, fuels: ['Híbrido', 'Gasolina'] },
  { make: 'Toyota', model: 'C-HR', body: 'SUV', base: 31000, fuels: ['Híbrido'] },
  { make: 'BMW', model: 'Serie 1', body: 'Compacto', base: 33000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'BMW', model: 'Serie 3', body: 'Berlina', base: 46000, fuels: ['Diésel', 'Gasolina', 'Híbrido'] },
  { make: 'BMW', model: 'X1', body: 'SUV', base: 43000, fuels: ['Diésel', 'Gasolina'] },
  { make: 'Mercedes-Benz', model: 'Clase A', body: 'Compacto', base: 35000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'Mercedes-Benz', model: 'Clase C', body: 'Berlina', base: 49000, fuels: ['Diésel', 'Híbrido'] },
  { make: 'Audi', model: 'A3', body: 'Compacto', base: 34000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'Audi', model: 'Q3', body: 'SUV', base: 43000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'Renault', model: 'Clio', body: 'Utilitario', base: 18000, fuels: ['Gasolina', 'Diésel', 'GLP'] },
  { make: 'Renault', model: 'Captur', body: 'SUV', base: 24000, fuels: ['Gasolina', 'Híbrido'] },
  { make: 'Peugeot', model: '208', body: 'Utilitario', base: 19000, fuels: ['Gasolina', 'Eléctrico'] },
  { make: 'Peugeot', model: '3008', body: 'SUV', base: 34000, fuels: ['Diésel', 'Híbrido'] },
  { make: 'Kia', model: 'Sportage', body: 'SUV', base: 33000, fuels: ['Gasolina', 'Híbrido'] },
  { make: 'Hyundai', model: 'Tucson', body: 'SUV', base: 33000, fuels: ['Gasolina', 'Híbrido'] },
  { make: 'Dacia', model: 'Sandero', body: 'Utilitario', base: 13500, fuels: ['Gasolina', 'GLP'] },
  { make: 'Tesla', model: 'Model 3', body: 'Berlina', base: 43000, fuels: ['Eléctrico'] },
  { make: 'Fiat', model: '500', body: 'Utilitario', base: 16000, fuels: ['Gasolina', 'Híbrido'] },
  { make: 'Mazda', model: 'MX-5', body: 'Descapotable', base: 31000, fuels: ['Gasolina'] },
  { make: 'Ford', model: 'Focus', body: 'Compacto', base: 25000, fuels: ['Gasolina', 'Diésel'] },
  { make: 'Skoda', model: 'Octavia', body: 'Familiar', base: 28000, fuels: ['Diésel', 'Gasolina'] },
];

export const PLACES: { city: string; region: string }[] = [
  { city: 'Madrid', region: 'Madrid' },
  { city: 'Alcalá de Henares', region: 'Madrid' },
  { city: 'Barcelona', region: 'Cataluña' },
  { city: 'Girona', region: 'Cataluña' },
  { city: 'Valencia', region: 'Comunidad Valenciana' },
  { city: 'Alicante', region: 'Comunidad Valenciana' },
  { city: 'Sevilla', region: 'Andalucía' },
  { city: 'Málaga', region: 'Andalucía' },
  { city: 'Granada', region: 'Andalucía' },
  { city: 'Bilbao', region: 'País Vasco' },
  { city: 'Zaragoza', region: 'Aragón' },
  { city: 'Valladolid', region: 'Castilla y León' },
  { city: 'A Coruña', region: 'Galicia' },
  { city: 'Murcia', region: 'Región de Murcia' },
  { city: 'Palma', region: 'Islas Baleares' },
  { city: 'Oviedo', region: 'Asturias' },
  { city: 'Pamplona', region: 'Navarra' },
];

const COLORS = ['#b3261e', '#1f3a5f', '#2f2f2f', '#e6e6e6', '#6b7b8c', '#0f6b4f', '#c9811f', '#5a2d82', '#8a8f94'];

// Generador pseudoaleatorio con semilla (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export function makeExampleCars(count = 56, seed = 2026): Car[] {
  const r = rng(seed);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const cars: Car[] = [];
  for (let i = 0; i < count; i++) {
    const m = MODELS[i % MODELS.length];
    const year = 2012 + Math.floor(r() * 14); // 2012–2025
    const age = 2026 - year;
    const km = Math.max(3000, Math.round((age * 13000 + (r() - 0.5) * 30000) / 500) * 500);
    const fuel = pick(m.fuels);
    const value = m.base * Math.pow(0.86, age) * (1 - Math.min(0.25, km / 800000)) * (0.92 + r() * 0.16);
    const price = Math.max(3500, Math.round(value / 100) * 100);
    const place = pick(PLACES);
    cars.push({
      id: `ejemplo-${i + 1}`,
      make: m.make,
      model: m.model,
      price,
      year,
      km,
      fuel,
      body: m.body,
      city: place.city,
      region: place.region,
      photo: carSvg(pick(COLORS), m.body),
      // No hay anuncio real: el botón abre la búsqueda de esa marca en AutoScout24
      url: `https://www.autoscout24.es/lst/${slug(m.make)}`,
      isExample: true,
    });
  }
  return cars;
}
