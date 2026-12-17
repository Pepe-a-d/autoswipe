export const FUELS = ['Gasolina', 'Diésel', 'Híbrido', 'Eléctrico', 'GLP'] as const;
export type Fuel = (typeof FUELS)[number];

export type Body = 'Utilitario' | 'Compacto' | 'Berlina' | 'SUV' | 'Familiar' | 'Descapotable';

export interface Car {
  id: string;
  make: string;
  model: string;
  price: number; // euros
  year: number;
  km: number;
  fuel: Fuel;
  body: Body;
  city: string;
  region: string; // comunidad autónoma, para el filtro de zona
  photo: string; // URL o data: URI
  url: string; // enlace a AutoScout24
  isExample: boolean; // true = coche inventado, se marca "EJEMPLO" en pantalla
}

export interface Filters {
  priceMin: number | null;
  priceMax: number | null;
  makes: string[]; // vacío = todas
  yearMin: number | null;
  yearMax: number | null;
  kmMax: number | null;
  fuels: Fuel[]; // vacío = todos
  regions: string[]; // vacío = toda España
}

export type SwipeDirection = 'like' | 'nope';
