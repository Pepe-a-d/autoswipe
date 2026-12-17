import { describe, expect, it } from 'vitest';
import {
  emptyState,
  loadState,
  recordSwipe,
  removeFavorite,
  resetSeen,
  saveState,
  selectPerson,
} from '../src/logic/store';
import { car, memoryStorage } from './helpers';

describe('favoritos propios de cada persona', () => {
  it('me gusta añade a favoritos de quien está usando la app, sin duplicar', () => {
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, car('x'), 'like');
    s = recordSwipe(s, car('x'), 'like');
    s = recordSwipe(s, car('y'), 'nope');
    expect(s.people.Ana.favorites.map((c) => c.id)).toEqual(['x']);
  });

  it('cada persona tiene su lista', () => {
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, car('x'), 'like');
    s = selectPerson(s, 'Luis');
    expect(s.people.Luis.favorites).toEqual([]);
    s = recordSwipe(s, car('z'), 'like');
    s = selectPerson(s, 'Ana');
    expect(s.people.Ana.favorites.map((c) => c.id)).toEqual(['x']);
    expect(s.people.Luis.favorites.map((c) => c.id)).toEqual(['z']);
  });

  it('quitar un favorito', () => {
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, car('x'), 'like');
    s = removeFavorite(s, 'x');
    expect(s.people.Ana.favorites).toEqual([]);
  });

  it('se guarda en el móvil y se recupera al volver', () => {
    const storage = memoryStorage();
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, car('x'), 'like');
    saveState(storage, s);
    const back = loadState(storage);
    expect(back.current).toBe('Ana');
    expect(back.people.Ana.favorites[0].id).toBe('x');
  });

  it('datos guardados rotos no rompen la app', () => {
    expect(loadState(memoryStorage({ 'autoswipe:v1': '{no es json' }))).toEqual(emptyState());
  });

  it('repasar descartados no vuelve a enseñar los favoritos', () => {
    let s = selectPerson(emptyState(), 'Ana');
    s = recordSwipe(s, car('x'), 'like');
    s = recordSwipe(s, car('y'), 'nope');
    s = resetSeen(s);
    expect(s.people.Ana.seen).toEqual(['x']);
  });
});
