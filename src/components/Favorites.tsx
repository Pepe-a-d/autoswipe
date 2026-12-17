import type { Car } from '../types';
import { autoscoutLabel, formatKm, formatPrice } from '../format';
import { IconHeart, IconOut, IconX } from './Icons';

interface Props {
  name: string;
  favorites: Car[];
  onRemove: (id: string) => void;
  onGoSwipe: () => void;
}

export function Favorites({ name, favorites, onRemove, onGoSwipe }: Props) {
  if (!favorites.length)
    return (
      <div className="empty">
        <IconHeart className="empty-icon" />
        <h2>Aún no tienes favoritos</h2>
        <p>Desliza a la derecha los coches que te gusten y aparecerán aquí.</p>
        <div className="empty-actions">
          <button className="btn" onClick={onGoSwipe}>
            Empezar a deslizar
          </button>
        </div>
      </div>
    );
  return (
    <section className="panel">
      <h1 className="panel-title">
        Favoritos de {name} <small>{favorites.length}</small>
      </h1>
      <ul className="fav-list" aria-label="Favoritos">
        {favorites.map((car) => (
          <li key={car.id} className="fav">
            <div className="fav-main">
              <div className="fav-photo">
                <img src={car.photo} alt="" loading="lazy" />
                {car.isExample && <span className="badge-example small">Ejemplo</span>}
              </div>
              <div className="fav-info">
                <h2>
                  {car.make} <span>{car.model}</span>
                </h2>
                <span className="price">{formatPrice(car.price)}</span>
                <span className="fav-facts">
                  {[String(car.year), formatKm(car.km), car.fuel].map((v, i, all) => (
                    <span key={i}>
                      <span className="nowrap">{v}</span>
                      {/* espacio duro antes del punto: si hay que partir la línea, se parte después */}
                      {i < all.length - 1 ? '\u00a0· ' : ''}
                    </span>
                  ))}
                </span>
                <span className="fav-facts">{car.city}</span>
              </div>
              <button
                className="fav-remove"
                onClick={() => onRemove(car.id)}
                aria-label={`Quitar ${car.make} ${car.model}`}
              >
                <IconX />
              </button>
            </div>
            <div className="fav-actions">
              <a className="btn btn-ghost btn-small" href={car.url} target="_blank" rel="noopener noreferrer">
                {autoscoutLabel(car.isExample, car.make)}
                <IconOut className="btn-icon" />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
