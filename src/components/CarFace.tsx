import type { PointerEvent } from 'react';
import type { Car } from '../types';
import { autoscoutLabel, formatKm, formatPrice } from '../format';

export function CarInfo({ car }: { car: Car }) {
  return (
    <>
      <div className="card-title">
        <h2>
          {car.make} <span>{car.model}</span>
        </h2>
        <strong className="price">{formatPrice(car.price)}</strong>
      </div>
      <ul className="facts" aria-label="Datos del coche">
        <li>{car.year}</li>
        <li>{formatKm(car.km)}</li>
        <li>{car.fuel}</li>
      </ul>
      <p className="place">
        {car.city} · {car.region}
      </p>
    </>
  );
}

const stop = (e: PointerEvent) => e.stopPropagation(); // que tocar la flecha no empiece a deslizar

/**
 * Contenido de una tarjeta en capas, para el efecto 3D:
 * fondo (la foto difuminada, lo más lejano) · coche (la foto entera, sin recortar ni deformar) · textos (delante).
 */
export function CarFace({ car, decorative, withLink }: { car: Car; decorative?: boolean; withLink?: boolean }) {
  return (
    <>
      <div className="photo">
        {!decorative && <img className="layer-bg" src={car.photo} alt="" aria-hidden="true" draggable={false} />}
        <img className="layer-car" src={car.photo} alt={decorative ? '' : `${car.make} ${car.model}`} draggable={false} />
        {car.isExample && <span className="badge-example">Ejemplo</span>}
        {withLink && (
          <a
            className="open-ad"
            href={car.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={autoscoutLabel(car.isExample, car.make)}
            title={autoscoutLabel(car.isExample, car.make)}
            onPointerDown={stop}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
        )}
      </div>
      <div className="card-body layer-text">
        <CarInfo car={car} />
      </div>
    </>
  );
}
