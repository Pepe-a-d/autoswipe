import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../src/App';
import type { CarSource } from '../src/data/source';
import { STORAGE_KEY, emptyState, recordSwipe, selectPerson } from '../src/logic/store';
import { WELCOME_KEY } from '../src/components/Welcome';
import { car, fakeSource, memoryStorage } from './helpers';

afterEach(cleanup);

const CARS = [car('a', { make: 'Audi', model: 'A3' }), car('b', { make: 'BMW', model: 'X1' })];

/** Ana ya ha guardado el Audi y la bienvenida está vista. */
function storageWithFavorite() {
  const state = recordSwipe(selectPerson(emptyState(), 'Ana'), CARS[0], 'like');
  return memoryStorage({ [STORAGE_KEY]: JSON.stringify(state), [WELCOME_KEY]: '1' });
}

describe('estados de carga y error', () => {
  it('si falla la carga, avisa en Deslizar y «Reintentar» vuelve a pedir los coches', async () => {
    let calls = 0;
    const flaky: CarSource = {
      ...fakeSource(CARS),
      loadCars: async (f) => {
        calls += 1;
        if (calls === 1) throw new Error('sin conexión');
        return fakeSource(CARS).loadCars(f);
      },
    };
    render(<App source={flaky} storage={storageWithFavorite()} />);
    expect((await screen.findByRole('alert')).textContent).toContain('No se han podido cargar los coches');
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByTestId('swipe-card')).toBeTruthy();
    expect(calls).toBe(2);
  });

  it('el error de carga no tapa los favoritos', async () => {
    const broken: CarSource = { ...fakeSource(CARS), loadCars: () => Promise.reject(new Error('caído')) };
    render(<App source={broken} storage={storageWithFavorite()} />);
    await screen.findByRole('alert');
    fireEvent.click(screen.getByRole('button', { name: /Favoritos/ }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('list', { name: 'Favoritos' }).textContent).toContain('Audi');
  });

  it('mientras carga enseña el esqueleto de la tarjeta', async () => {
    const slow: CarSource = { ...fakeSource(CARS), loadCars: () => new Promise(() => {}) };
    render(<App source={slow} storage={storageWithFavorite()} />);
    expect(screen.getByRole('status', { name: 'Cargando coches' })).toBeTruthy();
  });
});
