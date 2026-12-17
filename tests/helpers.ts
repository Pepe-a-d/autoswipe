import type { Car } from '../src/types';
import type { CarSource } from '../src/data/source';
import { applyFilters } from '../src/logic/filters';

export function car(id: string, over: Partial<Car> = {}): Car {
  return {
    id,
    make: 'Seat',
    model: 'León',
    price: 15000,
    year: 2019,
    km: 60000,
    fuel: 'Gasolina',
    body: 'Compacto',
    city: 'Madrid',
    region: 'Madrid',
    photo: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
    url: 'https://www.autoscout24.es/lst/seat',
    isExample: true,
    ...over,
  };
}

export function fakeSource(cars: Car[]): CarSource {
  return {
    label: 'Prueba',
    isExample: true,
    loadCars: async (f) => applyFilters(cars, f),
    options: () => ({ makes: [...new Set(cars.map((c) => c.make))], regions: [...new Set(cars.map((c) => c.region))] }),
  };
}

export function memoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, String(v)),
  };
}
