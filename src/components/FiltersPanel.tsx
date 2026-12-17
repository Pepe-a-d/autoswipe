import { useState } from 'react';
import { FUELS, type Filters, type Fuel } from '../types';
import { emptyFilters } from '../logic/filters';

interface Props {
  filters: Filters;
  makes: string[];
  regions: string[];
  onApply: (f: Filters) => void;
}

const toNum = (v: string): number | null => {
  const n = Number(v.replace(/\./g, '').replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n;
};

function NumField(props: { label: string; value: number | null; onChange: (v: number | null) => void; placeholder: string }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <input
        type="text"
        inputMode="numeric"
        placeholder={props.placeholder}
        value={props.value ?? ''}
        onChange={(e) => props.onChange(toNum(e.target.value))}
      />
    </label>
  );
}

function Chips<T extends string>(props: { legend: string; all: readonly T[]; selected: T[]; onChange: (v: T[]) => void }) {
  const toggle = (v: T) =>
    props.onChange(props.selected.includes(v) ? props.selected.filter((x) => x !== v) : [...props.selected, v]);
  return (
    <fieldset className="chips">
      <legend>
        {props.legend} <small>{props.selected.length ? `${props.selected.length} elegidas` : 'todas'}</small>
      </legend>
      {props.all.map((v) => (
        <button
          type="button"
          key={v}
          className={`chip ${props.selected.includes(v) ? 'on' : ''}`}
          aria-pressed={props.selected.includes(v)}
          onClick={() => toggle(v)}
        >
          {v}
        </button>
      ))}
    </fieldset>
  );
}

export function FiltersPanel({ filters, makes, regions, onApply }: Props) {
  const [f, setF] = useState<Filters>(filters);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((prev) => ({ ...prev, [k]: v }));

  return (
    <form
      className="panel filters"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(f);
      }}
    >
      <h2>Filtros</h2>
      <div className="row">
        <NumField label="Precio desde (€)" placeholder="0" value={f.priceMin} onChange={(v) => set('priceMin', v)} />
        <NumField label="Precio hasta (€)" placeholder="sin límite" value={f.priceMax} onChange={(v) => set('priceMax', v)} />
      </div>
      <div className="row">
        <NumField label="Año desde" placeholder="2012" value={f.yearMin} onChange={(v) => set('yearMin', v)} />
        <NumField label="Año hasta" placeholder="2025" value={f.yearMax} onChange={(v) => set('yearMax', v)} />
      </div>
      <div className="row">
        <NumField label="Km máximos" placeholder="sin límite" value={f.kmMax} onChange={(v) => set('kmMax', v)} />
      </div>
      <Chips legend="Combustible" all={FUELS} selected={f.fuels} onChange={(v: Fuel[]) => set('fuels', v)} />
      <Chips legend="Marca" all={makes} selected={f.makes} onChange={(v) => set('makes', v)} />
      <Chips legend="Zona" all={regions} selected={f.regions} onChange={(v) => set('regions', v)} />
      <div className="sticky-actions">
        <button type="button" className="btn btn-ghost" onClick={() => setF(emptyFilters())}>
          Quitar filtros
        </button>
        <button type="submit" className="btn">
          Aplicar
        </button>
      </div>
    </form>
  );
}
