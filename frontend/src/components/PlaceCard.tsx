import { Link } from "react-router";
import type { Place } from "../lib/types";
import { PLACE_TYPE_INFO, priceLabel } from "../lib/place-schema";

export function PlaceTypeBadge({ type }: { type: Place["type"] }) {
  const info = PLACE_TYPE_INFO[type];
  return (
    <span className="badge" style={{ "--cat": info.color } as React.CSSProperties}>
      {info.emoji} {info.label}
    </span>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="rating" title={`${value} de 5`}>
      ★ {value.toLocaleString("es-AR", { minimumFractionDigits: 1 })}
    </span>
  );
}

export function PlaceCard({ place }: { place: Place }) {
  const info = PLACE_TYPE_INFO[place.type];
  return (
    <Link to={`/lugares/${place.id}`} className="quest-card" style={{ "--cat": info.color } as React.CSSProperties}>
      <div className="quest-card-art">
        {place.imageUrl ? <img src={place.imageUrl} alt="" loading="lazy" /> : <span className="art-emoji">{info.emoji}</span>}
        <span className="xp-chip">{priceLabel(place.priceLevel)}</span>
        {place.openLate && <span className="night-chip">🌙 Abre tarde</span>}
      </div>
      <div className="quest-card-body">
        <PlaceTypeBadge type={place.type} />
        <h3>{place.name}</h3>
        <p className="muted">📍 {place.neighborhood}</p>
        <div className="quest-card-foot">
          <Rating value={place.rating} />
          <span className="muted">{place.address}</span>
        </div>
      </div>
    </Link>
  );
}
