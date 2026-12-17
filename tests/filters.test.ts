import { describe, expect, it } from 'vitest';
import { applyFilters, countActiveFilters, emptyFilters } from '../src/logic/filters';
import { exampleSource } from '../src/data/source';
import { car } from './helpers';

const CARS = [
  car('1', { make: 'Seat', price: 9000, year: 2014, km: 150000, fuel: 'Diésel', region: 'Madrid' }),
  car('2', { make: 'BMW', price: 25000, year: 2020, km: 40000, fuel: 'Gasolina', region: 'Cataluña' }),
  car('3', { make: 'Tesla', price: 32000, year: 2022, km: 20000, fuel: 'Eléctrico', region: 'Andalucía' }),
  car('4', { make: 'Seat', price: 14000, year: 2018, km: 90000, fuel: 'GLP', region: 'Andalucía' }),
];
const ids = (cs: { id: string }[]) => cs.map((c) => c.id);

describe('filtros', () => {
  it('sin filtros enseña todo', () => {
    expect(ids(applyFilters(CARS, emptyFilters()))).toEqual(['1', '2', '3', '4']);
  });
  it('precio mínimo y máximo', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), priceMin: 10000, priceMax: 26000 }))).toEqual(['2', '4']);
  });
  it('marca', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), makes: ['Seat'] }))).toEqual(['1', '4']);
  });
  it('año', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), yearMin: 2019 }))).toEqual(['2', '3']);
    expect(ids(applyFilters(CARS, { ...emptyFilters(), yearMax: 2018 }))).toEqual(['1', '4']);
  });
  it('km máximos', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), kmMax: 50000 }))).toEqual(['2', '3']);
  });
  it('combustible', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), fuels: ['Eléctrico', 'GLP'] }))).toEqual(['3', '4']);
  });
  it('zona', () => {
    expect(ids(applyFilters(CARS, { ...emptyFilters(), regions: ['Andalucía'] }))).toEqual(['3', '4']);
  });
  it('varios a la vez', () => {
    const f = { ...emptyFilters(), makes: ['Seat'], regions: ['Andalucía'], kmMax: 100000 };
    expect(ids(applyFilters(CARS, f))).toEqual(['4']);
    expect(countActiveFilters(f)).toBe(3);
  });
  it('la fuente de ejemplo aplica los filtros y marca sus coches como ejemplo', async () => {
    const src = exampleSource();
    const all = await src.loadCars(emptyFilters());
    expect(all.length).toBeGreaterThan(40);
    expect(all.every((c) => c.isExample)).toBe(true);
    const cheap = await src.loadCars({ ...emptyFilters(), priceMax: 10000 });
    expect(cheap.length).toBeGreaterThan(0);
    expect(cheap.every((c) => c.price <= 10000)).toBe(true);
  });
});
