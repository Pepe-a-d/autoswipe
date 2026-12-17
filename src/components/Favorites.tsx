import type { Car } from '../types';
import { autoscoutLabel, formatKm, formatPrice } from '../format';

interface Props {
  name: string;
  favorites: Car[];
  onRemove: (id: string) => void;
}

export function Favorites({ name, favorites, onRemove }: Props) {
  if (!favorites.length)
    return (
      <div className="empty">
        <h2>Aún no tienes favoritos</h2>
        <p>Desliza a la derecha los coches que te gusten y aparecerán aquí.</p>
      </div>
    );
  return (
    <section className="panel">
      <h2>
        Favoritos de {name} <small>({favorites.length})</small>
      </h2>
      <ul className="fav-list" aria-label="Favoritos">
        {favorites.map((car) => (
          <li key={car.id} className="fav">
            <img src={car.photo} alt="" />
            <div className="fav-info">
              <strong>
                {car.make} {car.model}
              </strong>
              {car.isExample && <span className="badge-example small">Ejemplo</span>}
              <span className="price">{formatPrice(car.price)}</span>
              <span className="muted">
                {car.year} · {formatKm(car.km)} · {car.fuel} · {car.city}
              </span>
              <div className="fav-actions">
                <a href={car.url} target="_blank" rel="noopener noreferrer">
                  {autoscoutLabel(car.isExample, car.make)}
                </a>
                <button className="text-btn" onClick={() => onRemove(car.id)} aria-label={`Quitar ${car.make} ${car.model}`}>
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
