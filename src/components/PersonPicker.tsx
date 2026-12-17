import { useState } from 'react';

interface Props {
  names: string[];
  current?: string | null;
  onPick: (name: string) => void;
  compact?: boolean;
}

export function PersonPicker({ names, current, onPick, compact }: Props) {
  const [name, setName] = useState('');
  const others = names.filter((n) => n !== current);
  return (
    <div className={compact ? 'picker compact' : 'picker'}>
      {!compact && (
        <>
          <p className="brand-big">AutoSwipe</p>
          <h2 className="picker-title">¿Quién eres?</h2>
          <p className="muted">Cada persona tiene sus propios favoritos y gustos en este móvil.</p>
        </>
      )}
      {others.length > 0 && (
        <div className="chips" role="group" aria-label="Personas de este móvil">
          {!compact && <p className="field-label chips-label">Ya en este móvil</p>}
          {others.map((n) => (
            <button key={n} className="chip" onClick={() => onPick(n)}>
              {n}
            </button>
          ))}
        </div>
      )}
      <form
        className="name-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onPick(name);
          setName('');
        }}
      >
        <label className="field-label" htmlFor={compact ? 'pp-name-compact' : 'pp-name'}>
          {compact ? 'Nombre de otra persona' : others.length ? 'O escribe un nombre nuevo' : 'Tu nombre'}
        </label>
        <input
          id={compact ? 'pp-name-compact' : 'pp-name'}
          autoComplete="given-name"
          enterKeyHint="go"
          placeholder="Por ejemplo, Lucía"
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn" type="submit" disabled={!name.trim()}>
          Entrar
        </button>
      </form>
    </div>
  );
}
