/**
 * FUENTE DE DATOS — el único sitio de la app que sabe de dónde salen los coches.
 *
 * Para cambiar a datos reales basta con escribir otra fuente que cumpla `CarSource`
 * y cambiar la línea `export const carSource = ...` del final. Nada más de la app cambia.
 */
import type { Car, Filters } from '../types';
import { applyFilters } from '../logic/filters';
import { makeExampleCars, PLACES } from './exampleCars';

export interface CarSource {
  /** Nombre que se enseña en Perfil > Datos. */
  label: string;
  /** true = coches inventados: la app enseña el aviso "ejemplo". */
  isExample: boolean;
  /** Devuelve los coches que cumplen los filtros. */
  loadCars(filters: Filters): Promise<Car[]>;
  /** Opciones para los filtros (marcas y zonas disponibles). */
  options(): { makes: string[]; regions: string[] };
}

export function exampleSource(): CarSource {
  const all = makeExampleCars();
  return {
    label: 'Coches de ejemplo (inventados)',
    isExample: true,
    async loadCars(filters) {
      return applyFilters(all, filters);
    },
    options() {
      const makes = [...new Set(all.map((c) => c.make))].sort((a, b) => a.localeCompare(b, 'es'));
      const regions = [...new Set(PLACES.map((p) => p.region))].sort((a, b) => a.localeCompare(b, 'es'));
      return { makes, regions };
    },
  };
}

// ⬇️ Cambia esta línea para conectar otra fuente.
export const carSource: CarSource = exampleSource();
