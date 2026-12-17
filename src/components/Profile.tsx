import { useState } from 'react';
import type { PersonState } from '../logic/store';
import { PersonPicker } from './PersonPicker';

interface Props {
  name: string;
  person: PersonState;
  names: string[];
  sourceLabel: string;
  isExample: boolean;
  onSwitch: (name: string) => void;
  onResetTaste: () => void;
  onResetSeen: () => void;
  motionNeeded: boolean;
  onRequestMotion: () => Promise<boolean>;
  onShowWelcome: () => void;
}

function topLikes(person: PersonState): string[] {
  return Object.entries(person.taste.weights)
    .filter(([k, w]) => w > 0 && !k.startsWith('model:'))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k]) => k.split(':')[1]);
}

export function Profile(p: Props) {
  const [done, setDone] = useState<{ where: 'taste' | 'motion'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const likes = topLikes(p.person);
  const { likes: nLikes, nopes } = p.person.taste;
  return (
    <section className="panel profile">
      <h1 className="panel-title">Perfil de {p.name}</h1>

      <section className="group-block" aria-labelledby="pf-taste">
        <h2 id="pf-taste">Tus gustos</h2>
        {nLikes + nopes === 0 ? (
          <p className="muted">Aún no has deslizado nada. Cuantos más coches deslices, mejor sale el orden.</p>
        ) : (
          <>
            <p className="stats">
              <span>
                <b>{nLikes}</b> me gusta
              </span>
              <span>
                <b>{nopes}</b> descartes
              </span>
            </p>
            {likes.length > 0 && <p className="muted">Te salen antes: {likes.join(', ')}.</p>}
          </>
        )}
        {nLikes + nopes > 0 && (
          <div className="stack-actions">
            {nopes > 0 && (
              <button
                className="btn btn-ghost"
                onClick={() => {
                  p.onResetSeen();
                  setDone({ where: 'taste', text: 'Los coches descartados vuelven a salir.' });
                }}
              >
                Repasar descartados
              </button>
            )}
            {!confirmReset ? (
              <button className="btn btn-quiet btn-danger" onClick={() => setConfirmReset(true)}>
                Reiniciar mis gustos
              </button>
            ) : (
              <div className="confirm" role="group" aria-label="Confirmar reinicio de gustos">
                <p>El orden volverá a empezar de cero. Tus favoritos no se borran.</p>
                <div className="row">
                  <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                    Cancelar
                  </button>
                  <button
                    className="btn btn-danger-solid"
                    onClick={() => {
                      p.onResetTaste();
                      setConfirmReset(false);
                      setDone({ where: 'taste', text: 'Gustos reiniciados: el orden vuelve a empezar de cero.' });
                    }}
                  >
                    Sí, reiniciar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        {done?.where === 'taste' && (
          <p role="status" className="ok">
            {done.text}
          </p>
        )}
      </section>

      <section className="group-block" aria-labelledby="pf-who">
        <h2 id="pf-who">Cambiar de persona</h2>
        <PersonPicker compact names={p.names} current={p.name} onPick={p.onSwitch} />
      </section>

      <section className="group-block" aria-labelledby="pf-3d">
        <h2 id="pf-3d">Efecto 3D</h2>
        <p className="muted">
          {p.motionNeeded
            ? 'En iPhone hay que dar permiso para usar el sensor de movimiento. Sin permiso, el efecto sigue a tu dedo.'
            : 'Inclina el móvil para mover la tarjeta. Si tu móvil no tiene sensor, el efecto sigue a tu dedo.'}
        </p>
        <div className="stack-actions">
          {p.motionNeeded && (
            <button
              className="btn btn-ghost"
              onClick={async () =>
                setDone({
                  where: 'motion',
                  text: (await p.onRequestMotion())
                    ? 'Sensor de movimiento activado.'
                    : 'Sin permiso: el efecto seguirá a tu dedo.',
                })
              }
            >
              Activar sensor de movimiento
            </button>
          )}
          <button className="btn btn-ghost" onClick={p.onShowWelcome}>
            Ver la bienvenida otra vez
          </button>
        </div>
        {done?.where === 'motion' && (
          <p role="status" className="ok">
            {done.text}
          </p>
        )}
      </section>

      <section className="group-block" aria-labelledby="pf-data">
        <h2 id="pf-data">Datos</h2>
        <p className="muted">
          Fuente: {p.sourceLabel}.
          {p.isExample && ' Los coches marcados como «Ejemplo» son inventados; no son anuncios de AutoScout24.'}
        </p>
        <p className="muted">Tus favoritos se guardan solo en este móvil.</p>
      </section>
    </section>
  );
}
