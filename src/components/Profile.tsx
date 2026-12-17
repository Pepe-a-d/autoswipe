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
  const [done, setDone] = useState<string | null>(null);
  const likes = topLikes(p.person);
  return (
    <section className="panel">
      <h2>Hola, {p.name}</h2>

      <div className="box">
        <h3>Orden según tus gustos</h3>
        <p className="muted">
          {p.person.taste.likes + p.person.taste.nopes === 0
            ? 'Todavía no has deslizado nada. Cuantos más coches deslices, mejor sale el orden.'
            : `Llevas ${p.person.taste.likes} me gusta y ${p.person.taste.nopes} descartes.`}
        </p>
        {likes.length > 0 && <p>Te tira: {likes.join(', ')}</p>}
        <button
          className="btn btn-ghost"
          onClick={() => {
            p.onResetTaste();
            setDone('Gustos reiniciados: el orden vuelve a empezar de cero.');
          }}
        >
          Reiniciar mis gustos
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            p.onResetSeen();
            setDone('Los coches descartados vuelven a salir.');
          }}
        >
          Repasar descartados
        </button>
        {done && <p role="status" className="ok">{done}</p>}
      </div>

      <div className="box">
        <h3>Cambiar de persona</h3>
        <PersonPicker compact names={p.names} current={p.name} onPick={p.onSwitch} />
      </div>

      <div className="box">
        <h3>Efecto 3D</h3>
        <p className="muted">
          {p.motionNeeded
            ? 'En iPhone hay que dar permiso para usar el sensor de movimiento. Sin permiso, el efecto sigue a tu dedo.'
            : 'Inclina el móvil para mover la tarjeta. Si tu móvil no tiene sensor, el efecto sigue a tu dedo.'}
        </p>
        {p.motionNeeded && (
          <button
            className="btn btn-ghost"
            onClick={async () => setDone((await p.onRequestMotion()) ? 'Sensor de movimiento activado.' : 'Sin permiso: el efecto seguirá a tu dedo.')}
          >
            Activar sensor de movimiento
          </button>
        )}
        <button className="btn btn-ghost" onClick={p.onShowWelcome}>
          Ver la bienvenida otra vez
        </button>
      </div>

      <div className="box">
        <h3>Datos</h3>
        <p className="muted">
          Fuente: {p.sourceLabel}.
          {p.isExample && ' Los coches marcados como «Ejemplo» son inventados; no son anuncios de AutoScout24.'}
        </p>
        <p className="muted">Tus favoritos se guardan solo en este móvil.</p>
      </div>
    </section>
  );
}
