import { useEffect, useMemo, useState } from 'react';
import type { Car } from './types';
import { carSource as defaultSource, type CarSource } from './data/source';
import {
  currentPerson,
  loadState,
  recordSwipe,
  removeFavorite,
  resetSeen,
  resetTaste,
  saveState,
  selectPerson,
  setFilters,
} from './logic/store';
import { countActiveFilters } from './logic/filters';
import { Deck } from './components/Deck';
import { FiltersPanel } from './components/FiltersPanel';
import { Favorites } from './components/Favorites';
import { Profile } from './components/Profile';
import { PersonPicker } from './components/PersonPicker';
import { WELCOME_KEY, Welcome } from './components/Welcome';
import { motionPermissionNeeded, requestMotionPermission } from './ui/tilt';
import { IconCards, IconHeart, IconRetry, IconSliders, IconUser, IconWifiOff } from './components/Icons';

type Tab = 'deck' | 'favs' | 'filters' | 'me';

function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

interface Props {
  source?: CarSource;
  storage?: Storage;
}

export function App({ source = defaultSource, storage = browserStorage() }: Props) {
  const [state, setState] = useState(() => loadState(storage));
  const [tab, setTab] = useState<Tab>('deck');
  const [cars, setCars] = useState<Car[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // sube al pulsar «Reintentar»
  const person = currentPerson(state);
  const options = useMemo(() => source.options(), [source]);
  const [welcomeDone, setWelcomeDone] = useState(() => storage?.getItem(WELCOME_KEY) === '1');
  const finishWelcome = () => {
    try {
      storage?.setItem(WELCOME_KEY, '1');
    } catch {
      /* sin almacenamiento: la bienvenida volverá a salir la próxima vez */
    }
    setWelcomeDone(true);
  };
  const askMotion = () => requestMotionPermission(storage);

  useEffect(() => saveState(storage, state), [storage, state]);

  const filters = person?.filters;
  useEffect(() => {
    if (!filters) return;
    let alive = true;
    setCars(null);
    setError(null);
    source
      .loadCars(filters)
      .then((c) => alive && setCars(c))
      .catch(() => alive && setError('Revisa la conexión del móvil y vuelve a intentarlo.'));
    return () => {
      alive = false;
    };
  }, [source, filters, attempt]);

  if (!welcomeDone)
    return (
      <div className="app app-welcome">
        <Welcome onDone={finishWelcome} motionNeeded={motionPermissionNeeded()} onRequestMotion={askMotion} />
      </div>
    );

  if (!person || !state.current)
    return (
      <div className="app">
        <PersonPicker names={Object.keys(state.people)} onPick={(n) => setState((s) => selectPerson(s, n))} />
      </div>
    );

  const nFilters = countActiveFilters(person.filters);

  const tabs: {
    id: Tab;
    label: string;
    count?: number;
    Icon: typeof IconCards;
  }[] = [
    { id: 'deck', label: 'Deslizar', Icon: IconCards },
    {
      id: 'favs',
      label: 'Favoritos',
      count: person.favorites.length,
      Icon: IconHeart,
    },
    { id: 'filters', label: 'Filtros', count: nFilters, Icon: IconSliders },
    { id: 'me', label: 'Perfil', Icon: IconUser },
  ];

  return (
    <div className="app">
      <header className="top">
        <span className="brand">AutoSwipe</span>
        <button className="who" onClick={() => setTab('me')} aria-label={`Perfil de ${state.current}`}>
          <IconUser className="who-icon" />
          <span className="who-name">{state.current}</span>
        </button>
      </header>
      {source.isExample && (
        <p className="example-banner" role="note">
          Datos de ejemplo: estos coches no existen
        </p>
      )}

      <main className="content">
        {tab === 'deck' &&
          (error ? (
            <div className="empty" role="alert">
              <IconWifiOff className="empty-icon" />
              <h2>No se han podido cargar los coches</h2>
              <p>{error}</p>
              <div className="empty-actions">
                <button className="btn" onClick={() => setAttempt((n) => n + 1)}>
                  <IconRetry className="btn-icon" />
                  Reintentar
                </button>
              </div>
            </div>
          ) : (
            <Deck
              cars={cars}
              person={person}
              onSwipe={(car, dir) => setState((s) => recordSwipe(s, car, dir))}
              onResetSeen={() => setState(resetSeen)}
              onOpenFilters={() => setTab('filters')}
            />
          ))}
        {tab === 'favs' && (
          <Favorites
            name={state.current}
            favorites={person.favorites}
            onRemove={(id) => setState((s) => removeFavorite(s, id))}
            onGoSwipe={() => setTab('deck')}
          />
        )}
        {tab === 'filters' && (
          <FiltersPanel
            key={state.current}
            filters={person.filters}
            makes={options.makes}
            regions={options.regions}
            onApply={(f) => {
              setState((s) => setFilters(s, f));
              setTab('deck');
            }}
          />
        )}
        {tab === 'me' && (
          <Profile
            name={state.current}
            person={person}
            names={Object.keys(state.people)}
            sourceLabel={source.label}
            isExample={source.isExample}
            onSwitch={(n) => {
              setState((s) => selectPerson(s, n));
              setTab('deck');
            }}
            onResetTaste={() => setState(resetTaste)}
            onResetSeen={() => setState(resetSeen)}
            motionNeeded={motionPermissionNeeded()}
            onRequestMotion={askMotion}
            onShowWelcome={() => setWelcomeDone(false)}
          />
        )}
      </main>

      <nav className="tabs" aria-label="Secciones">
        {tabs.map(({ id, label, count, Icon }) => (
          <button
            key={id}
            className={tab === id ? 'on' : ''}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            <Icon className="tab-icon" />
            <span>
              {label}
              {count ? <b className="tab-count"> {count}</b> : null}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
