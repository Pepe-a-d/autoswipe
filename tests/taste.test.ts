import { describe, expect, it } from 'vitest';
import { emptyTaste, learn, rankCars } from '../src/logic/taste';
import { emptyState, recordSwipe, resetTaste, selectPerson } from '../src/logic/store';
import { car } from './helpers';

const fiat = car('fiat', { make: 'Fiat', model: '500', fuel: 'Gasolina', body: 'Utilitario', price: 9000, year: 2015, km: 110000 });
const bmwA = car('bmw-a', { make: 'BMW', model: 'Serie 3', fuel: 'Diésel', body: 'Berlina', price: 24000, year: 2020, km: 60000 });
const bmwB = car('bmw-b', { make: 'BMW', model: 'Serie 3', fuel: 'Diésel', body: 'Berlina', price: 26000, year: 2021, km: 50000 });
const audi = car('audi', { make: 'Audi', model: 'A4', fuel: 'Diésel', body: 'Berlina', price: 25000, year: 2020, km: 70000 });
const ids = (cs: { id: string }[]) => cs.map((c) => c.id);

describe('orden según tus gustos', () => {
  it('sin gustos mantiene el orden original', () => {
    expect(ids(rankCars([fiat, audi, bmwB], emptyTaste()))).toEqual(['fiat', 'audi', 'bmw-b']);
  });

  it('pone primero los parecidos a lo que te gusta', () => {
    const taste = learn(emptyTaste(), bmwA, 'like');
    expect(ids(rankCars([fiat, audi, bmwB], taste))).toEqual(['bmw-b', 'audi', 'fiat']);
  });

  it('lo que descartas baja', () => {
    let taste = learn(emptyTaste(), bmwA, 'like');
    taste = learn(taste, fiat, 'nope');
    const fiat2 = { ...fiat, id: 'fiat-2' };
    const ranked = ids(rankCars([fiat2, audi], taste));
    expect(ranked[ranked.length - 1]).toBe('fiat-2');
  });

  it('reiniciar los gustos vuelve al orden original', () => {
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, bmwA, 'like');
    expect(ids(rankCars([fiat, audi, bmwB], s.people.Ana.taste))[0]).toBe('bmw-b');
    s = resetTaste(s);
    expect(s.people.Ana.taste).toEqual(emptyTaste());
    expect(ids(rankCars([fiat, audi, bmwB], s.people.Ana.taste))).toEqual(['fiat', 'audi', 'bmw-b']);
    // los favoritos no se tocan al reiniciar gustos
    expect(s.people.Ana.favorites.map((c) => c.id)).toEqual(['bmw-a']);
  });
});
