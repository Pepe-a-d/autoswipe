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
          <h1 className="brand-big">AutoSwipe</h1>
          <h2>¿Quién eres?</h2>
          <p className="muted">Cada persona tiene sus propios favoritos y gustos en este móvil.</p>
        </>
      )}
      {others.length > 0 && (
        <div className="chips">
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
        <input
          aria-label="Tu nombre"
          placeholder={compact ? 'Otra persona…' : 'Tu nombre'}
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
