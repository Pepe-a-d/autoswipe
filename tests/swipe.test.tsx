import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../src/App';
import { STORAGE_KEY, emptyState, selectPerson, type AppState } from '../src/logic/store';
import { decideSwipe } from '../src/logic/swipe';
import { dragProgress, wavePath } from '../src/logic/wave';
import { WORDS } from '../src/ui/words';
import { WELCOME_KEY } from '../src/components/Welcome';
import { car, fakeSource, memoryStorage } from './helpers';

afterEach(cleanup);

const CARS = [
  car('a', { make: 'Audi', model: 'A3' }),
  car('b', { make: 'BMW', model: 'X1' }),
  car('c', { make: 'Fiat', model: '500' }),
  car('d', { make: 'Kia', model: 'Ceed' }),
  car('e', { make: 'Seat', model: 'Ibiza' }),
];

function setup() {
  const storage = memoryStorage({
    [STORAGE_KEY]: JSON.stringify(selectPerson(emptyState(), 'Ana')),
    [WELCOME_KEY]: '1', // bienvenida ya vista
  });
  render(<App source={fakeSource(CARS)} storage={storage} />);
  const saved = () => JSON.parse(storage.getItem(STORAGE_KEY)!) as AppState;
  return { storage, saved };
}

const topId = () => screen.getByTestId('swipe-card').getAttribute('data-car-id');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Arrastra con el dedo dx píxeles (la tarjeta mide 360 px de ancho en los tests). */
async function drag(dx: number, release = true) {
  const card = screen.getByTestId('swipe-card');
  fireEvent.pointerDown(card, { clientX: 180, clientY: 200, pointerId: 1 });
  fireEvent.pointerMove(card, { clientX: 180 + dx / 2, clientY: 205, pointerId: 1 });
  fireEvent.pointerMove(card, { clientX: 180 + dx, clientY: 210, pointerId: 1 });
  await wait(40); // un fotograma
  if (release) fireEvent.pointerUp(card, { clientX: 180 + dx, clientY: 210, pointerId: 1 });
}

describe('lógica de deslizar', () => {
  it('solo se guarda si se pasa de la mitad', () => {
    expect(decideSwipe(200, 360)).toBe('like');
    expect(decideSwipe(-200, 360)).toBe('nope');
    expect(decideSwipe(179, 360)).toBeNull();
    expect(decideSwipe(-120, 360)).toBeNull();
    expect(dragProgress(540, 360)).toBe(1);
  });

  it('la ola entra por la izquierda al dar me gusta y por la derecha al descartar', () => {
    const like = wavePath('like', 0.3, 200, 360, 480).fill;
    const nope = wavePath('nope', 0.3, 200, 360, 480).fill;
    expect(like.startsWith('M0 0')).toBe(true);
    expect(nope.startsWith('M360 0')).toBe(true);
    expect(wavePath('like', 0, 200, 360, 480).fill).toBe('M0 0Z');
    // al final la ola cubre todo el ancho
    expect(wavePath('like', 1, 200, 360, 480).fill).toContain('L360 0');
  });
});

describe('deslizar en la app', () => {
  it('arrastrar a la derecha = me gusta: va a favoritos y sale el siguiente', async () => {
    const { saved } = setup();
    await screen.findByTestId('swipe-card');
    expect(topId()).toBe('a');
    await drag(240);
    await waitFor(() => expect(topId()).toBe('b'));
    await waitFor(() => expect(saved().people.Ana.seen).toEqual(['a']));
    const ana = saved().people.Ana;
    expect(ana.favorites.map((c) => c.id)).toEqual(['a']);
    expect(ana.seen).toEqual(['a']);
  });

  it('arrastrar a la izquierda = descartar: no va a favoritos', async () => {
    const { saved } = setup();
    await screen.findByTestId('swipe-card');
    await drag(-240);
    await waitFor(() => expect(topId()).toBe('b'));
    await waitFor(() => expect(saved().people.Ana.seen).toEqual(['a']));
    const ana = saved().people.Ana;
    expect(ana.favorites).toEqual([]);
    expect(ana.seen).toEqual(['a']);
    expect(ana.taste.nopes).toBe(1);
  });

  it('soltar antes de la mitad: la ola vuelve y no se guarda nada', async () => {
    const { saved } = setup();
    await screen.findByTestId('swipe-card');
    await drag(120);
    await wait(800); // tiempo de sobra para la vuelta con rebote
    expect(topId()).toBe('a');
    const ana = saved().people.Ana;
    expect(ana.seen).toEqual([]);
    expect(ana.favorites).toEqual([]);
    expect(ana.taste.likes + ana.taste.nopes).toBe(0);
  });

  it('mientras arrastras aparece la palabra grande y se ilumina el botón', async () => {
    setup();
    await screen.findByTestId('swipe-card');
    expect(screen.getByText(WORDS.like)).toBeTruthy();
    expect(screen.getByText(WORDS.nope)).toBeTruthy();
    await drag(150, false);
    const deck = document.querySelector('.deck') as HTMLElement;
    await waitFor(() => expect(Number(deck.style.getPropertyValue('--like'))).toBeGreaterThan(0.3));
    expect(deck.style.getPropertyValue('--nope')).toBe('0');
    expect(deck.dataset.dir).toBe('like');
  });

  it('los botones lanzan la misma ola: me gusta y descartar', async () => {
    const { saved } = setup();
    await screen.findByTestId('swipe-card');
    fireEvent.click(screen.getByRole('button', { name: 'Me gusta' }));
    await waitFor(() => expect(topId()).toBe('b'), { timeout: 2000 });
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(topId()).toBe('c'), { timeout: 2000 });
    await waitFor(() => expect(saved().people.Ana.seen).toEqual(['a', 'b']));
    expect(saved().people.Ana.favorites.map((c) => c.id)).toEqual(['a']);
  });

  it('el favorito aparece en la pestaña Favoritos y se puede quitar', async () => {
    const { saved } = setup();
    await screen.findByTestId('swipe-card');
    await drag(260);
    await waitFor(() => expect(topId()).toBe('b'));
    fireEvent.click(screen.getByRole('button', { name: /Favoritos/ }));
    expect(screen.getByRole('list', { name: 'Favoritos' }).textContent).toContain('Audi');
    fireEvent.click(screen.getByRole('button', { name: 'Quitar Audi A3' }));
    expect(saved().people.Ana.favorites).toEqual([]);
  });

  it('la pila de detrás avanza un puesto y la miniatura resaltada cambia', async () => {
    setup();
    await screen.findByTestId('swipe-card');
    const fanIds = () => [...document.querySelectorAll('.fan-card')].length;
    expect(fanIds()).toBeGreaterThan(0);
    expect(document.querySelector('.thumb.on img')?.getAttribute('src')).toBeTruthy();
    const onBefore = document.querySelector('.thumb.on')?.getAttribute('data-id');
    expect(onBefore).toBe('a');
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(topId()).toBe('b'), { timeout: 2000 });
    expect(document.querySelector('.thumb.on')?.getAttribute('data-id')).toBe('b');
    // el coche de antes queda a la izquierda, atenuado
    expect(document.querySelector('.thumb[data-id="a"]')?.classList.contains('on')).toBe(false);
  });

  it('la flecha de la tarjeta abre AutoScout24 en otra pestaña', async () => {
    setup();
    await screen.findByTestId('swipe-card');
    const link = screen.getByRole('link', { name: 'Buscar Audi en AutoScout24' });
    expect(link.getAttribute('href')).toContain('autoscout24');
    expect(link.getAttribute('target')).toBe('_blank');
  });
});

describe('bienvenida', () => {
  it('sale solo la primera vez: 3 pantallas y después la app', async () => {
    const storage = memoryStorage();
    const { unmount } = render(<App source={fakeSource(CARS)} storage={storage} />);
    expect(screen.getByRole('heading', { name: 'Desliza' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    await screen.findByRole('heading', { name: 'Filtra' }, { timeout: 2000 });
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    await screen.findByRole('heading', { name: 'Guarda' }, { timeout: 2000 });
    fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));
    expect(screen.getByRole('heading', { name: '¿Quién eres?' })).toBeTruthy();
    expect(storage.getItem(WELCOME_KEY)).toBe('1');
    unmount();
    render(<App source={fakeSource(CARS)} storage={storage} />);
    expect(screen.queryByRole('heading', { name: 'Desliza' })).toBeNull();
    expect(screen.getByRole('heading', { name: '¿Quién eres?' })).toBeTruthy();
  });

  it('se puede pasar de pantalla arrastrando, y soltar a medias no cambia de pantalla', async () => {
    render(<App source={fakeSource(CARS)} storage={memoryStorage()} />);
    const box = document.querySelector('.welcome') as HTMLElement;
    const swipe = (dx: number) => {
      fireEvent.pointerDown(box, { clientX: 300, clientY: 300 });
      fireEvent.pointerMove(box, { clientX: 300 + dx, clientY: 300 });
      fireEvent.pointerUp(box, { clientX: 300 + dx, clientY: 300 });
    };
    swipe(-100); // menos de la mitad
    await wait(700);
    expect(screen.getByRole('heading', { name: 'Desliza' })).toBeTruthy();
    swipe(-260); // más de la mitad
    await screen.findByRole('heading', { name: 'Filtra' }, { timeout: 2000 });
  });

  it('Saltar va directo a la app', () => {
    render(<App source={fakeSource(CARS)} storage={memoryStorage()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saltar' }));
    expect(screen.getByRole('heading', { name: '¿Quién eres?' })).toBeTruthy();
  });
});
