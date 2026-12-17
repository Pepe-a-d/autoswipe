import type { Car, Filters, SwipeDirection } from '../types';
import { emptyFilters } from './filters';
import { emptyTaste, learn, type Taste } from './taste';

/**
 * Todo lo que es propio de cada persona: favoritos, coches ya vistos, gustos y filtros.
 * Se guarda en el propio móvil (localStorage), así cada amigo tiene lo suyo
 * y, si comparten móvil, cada uno elige su nombre al entrar.
 */
export interface PersonState {
  favorites: Car[]; // copia del coche, para que siga ahí aunque cambien los datos
  seen: string[]; // ids ya deslizados
  taste: Taste;
  filters: Filters;
}

export interface AppState {
  version: 1;
  current: string | null;
  people: Record<string, PersonState>;
}

export const STORAGE_KEY = 'autoswipe:v1';

export const emptyPerson = (): PersonState => ({
  favorites: [],
  seen: [],
  taste: emptyTaste(),
  filters: emptyFilters(),
});

export const emptyState = (): AppState => ({ version: 1, current: null, people: {} });

export function currentPerson(state: AppState): PersonState | null {
  return state.current ? (state.people[state.current] ?? null) : null;
}

function updateCurrent(state: AppState, fn: (p: PersonState) => PersonState): AppState {
  const p = currentPerson(state);
  if (!p || !state.current) return state;
  return { ...state, people: { ...state.people, [state.current]: fn(p) } };
}

/** Entra como una persona (la crea si no existe). */
export function selectPerson(state: AppState, rawName: string): AppState {
  const name = rawName.trim();
  if (!name) return state;
  return {
    ...state,
    current: name,
    people: state.people[name] ? state.people : { ...state.people, [name]: emptyPerson() },
  };
}

export function recordSwipe(state: AppState, car: Car, dir: SwipeDirection): AppState {
  return updateCurrent(state, (p) => ({
    ...p,
    seen: p.seen.includes(car.id) ? p.seen : [...p.seen, car.id],
    taste: learn(p.taste, car, dir),
    favorites:
      dir === 'like' && !p.favorites.some((f) => f.id === car.id) ? [car, ...p.favorites] : p.favorites,
  }));
}

export function removeFavorite(state: AppState, carId: string): AppState {
  return updateCurrent(state, (p) => ({ ...p, favorites: p.favorites.filter((f) => f.id !== carId) }));
}

export function resetTaste(state: AppState): AppState {
  return updateCurrent(state, (p) => ({ ...p, taste: emptyTaste() }));
}

/** Vuelve a enseñar los coches descartados (los favoritos siguen fuera del mazo). */
export function resetSeen(state: AppState): AppState {
  return updateCurrent(state, (p) => ({
    ...p,
    seen: p.seen.filter((id) => p.favorites.some((f) => f.id === id)),
  }));
}

export function setFilters(state: AppState, filters: Filters): AppState {
  return updateCurrent(state, (p) => ({ ...p, filters }));
}

export function loadState(storage: Pick<Storage, 'getItem'> | undefined): AppState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as AppState;
    if (parsed?.version !== 1 || typeof parsed.people !== 'object') return emptyState();
    // Rellena campos que falten si el formato creció
    for (const name of Object.keys(parsed.people)) {
      parsed.people[name] = { ...emptyPerson(), ...parsed.people[name] };
    }
    return parsed;
  } catch {
    return emptyState();
  }
}

export function saveState(storage: Pick<Storage, 'setItem'> | undefined, state: AppState): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* almacenamiento lleno o bloqueado: seguimos sin guardar */
  }
}
