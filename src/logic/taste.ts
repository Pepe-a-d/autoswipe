import type { Car, SwipeDirection } from '../types';

/**
 * Perfil de gustos de una persona. Se aprende de lo que desliza:
 * cada "me gusta" suma puntos a la marca, modelo, combustible y carrocería del coche,
 * cada "descartar" resta un poco, y se recuerdan precio, año y km de lo que le gusta.
 */
export interface Taste {
  likes: number;
  nopes: number;
  weights: Record<string, number>;
  liked: { price: number[]; year: number[]; km: number[] };
}

export const emptyTaste = (): Taste => ({
  likes: 0,
  nopes: 0,
  weights: {},
  liked: { price: [], year: [], km: [] },
});

const FEATURE_WEIGHT = { make: 1, model: 1.5, fuel: 0.8, body: 0.8 } as const;
const MEMORY = 30; // últimos N "me gusta" para precio/año/km

function features(car: Car): [string, number][] {
  return [
    [`make:${car.make}`, FEATURE_WEIGHT.make],
    [`model:${car.make} ${car.model}`, FEATURE_WEIGHT.model],
    [`fuel:${car.fuel}`, FEATURE_WEIGHT.fuel],
    [`body:${car.body}`, FEATURE_WEIGHT.body],
  ];
}

export function learn(taste: Taste, car: Car, dir: SwipeDirection): Taste {
  const weights = { ...taste.weights };
  const delta = dir === 'like' ? 1 : -0.5;
  for (const [key] of features(car)) weights[key] = (weights[key] ?? 0) + delta;
  const keep = (arr: number[], v: number) => [...arr, v].slice(-MEMORY);
  return {
    likes: taste.likes + (dir === 'like' ? 1 : 0),
    nopes: taste.nopes + (dir === 'nope' ? 1 : 0),
    weights,
    liked:
      dir === 'like'
        ? {
            price: keep(taste.liked.price, car.price),
            year: keep(taste.liked.year, car.year),
            km: keep(taste.liked.km, car.km),
          }
        : taste.liked,
  };
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const bell = (v: number, center: number, spread: number) => Math.exp(-(((v - center) / spread) ** 2));

/** Puntuación de un coche según los gustos (más alto = más parecido a lo que te gusta). */
export function scoreCar(taste: Taste, car: Car): number {
  if (taste.likes === 0 && taste.nopes === 0) return 0;
  let s = 0;
  for (const [key, w] of features(car)) s += (taste.weights[key] ?? 0) * w;
  s /= Math.max(1, taste.likes);
  const { price, year, km } = taste.liked;
  if (price.length) {
    const p = mean(price);
    s += 1.2 * bell(car.price, p, 0.35 * p + 1000);
    s += 0.8 * bell(car.year, mean(year), 3);
    const k = mean(km);
    s += 0.6 * bell(car.km, k, 40000 + 0.3 * k);
  }
  return s;
}

/** Ordena los coches poniendo primero los más parecidos a tus gustos. Sin gustos, deja el orden original. */
export function rankCars(cars: Car[], taste: Taste): Car[] {
  return cars
    .map((car, i) => ({ car, i, s: scoreCar(taste, car) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.car);
}
