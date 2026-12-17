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

function NumField(props: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder: string;
}) {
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

function Chips<T extends string>(props: {
  legend: string;
  /** «todos» o «todas», para que concuerde con la palabra de la leyenda */
  allWord: 'todos' | 'todas';
  all: readonly T[];
  selected: T[];
  onChange: (v: T[]) => void;
}) {
  const toggle = (v: T) =>
    props.onChange(props.selected.includes(v) ? props.selected.filter((x) => x !== v) : [...props.selected, v]);
  return (
    <fieldset className="chips">
      <legend>
        {props.legend}{' '}
        <small>
          {props.selected.length
            ? `${props.selected.length} ${props.allWord === 'todos' ? 'elegidos' : 'elegidas'}`
            : props.allWord}
        </small>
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
      <h1 className="panel-title">Filtros</h1>
      <fieldset className="group">
        <legend>Precio</legend>
        <div className="row">
          <NumField
            label="Desde (€)"
            placeholder="Cualquiera"
            value={f.priceMin}
            onChange={(v) => set('priceMin', v)}
          />
          <NumField
            label="Hasta (€)"
            placeholder="Sin límite"
            value={f.priceMax}
            onChange={(v) => set('priceMax', v)}
          />
        </div>
      </fieldset>
      <fieldset className="group">
        <legend>Año</legend>
        <div className="row">
          <NumField label="Desde" placeholder="Cualquiera" value={f.yearMin} onChange={(v) => set('yearMin', v)} />
          <NumField label="Hasta" placeholder="Cualquiera" value={f.yearMax} onChange={(v) => set('yearMax', v)} />
        </div>
      </fieldset>
      <div className="row">
        <NumField
          label="Kilómetros máximos"
          placeholder="Sin límite"
          value={f.kmMax}
          onChange={(v) => set('kmMax', v)}
        />
      </div>
      <Chips
        legend="Combustible"
        allWord="todos"
        all={FUELS}
        selected={f.fuels}
        onChange={(v: Fuel[]) => set('fuels', v)}
      />
      <Chips legend="Marca" allWord="todas" all={makes} selected={f.makes} onChange={(v) => set('makes', v)} />
      <Chips legend="Zona" allWord="todas" all={regions} selected={f.regions} onChange={(v) => set('regions', v)} />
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
