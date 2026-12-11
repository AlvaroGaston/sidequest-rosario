import { Link, useParams } from "react-router";
import { useGetPlaceQuery } from "../store/placesApi";
import { PLACE_TYPE_INFO, priceLabel } from "../lib/place-schema";
import { errorStatus } from "../lib/errors";
import { PlaceTypeBadge, Rating } from "../components/PlaceCard";
import { Spinner } from "../components/ui";
import { NotFoundPage } from "./NotFoundPage";

export function PlaceDetailPage() {
  const { id = "" } = useParams();
  const { data: place, isLoading, error } = useGetPlaceQuery(id);

  if (isLoading) return <Spinner />;
  const status = errorStatus(error);
  if (status === 404 || status === 400) return <NotFoundPage />;
  if (error || !place) return <div className="alert">No se pudo cargar el lugar.</div>;

  const info = PLACE_TYPE_INFO[place.type];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.address}, Rosario, Santa Fe`)}`;

  return (
    <article className="detail" style={{ "--cat": info.color } as React.CSSProperties}>
      <Link to="/lugares" className="back-link">
        ← Volver a los lugares
      </Link>
      <div className="detail-card">
        <div className="detail-art">
          {place.imageUrl ? <img src={place.imageUrl} alt={place.name} /> : <span className="art-emoji big">{info.emoji}</span>}
        </div>
        <div className="detail-body">
          <div className="chips">
            <PlaceTypeBadge type={place.type} />
            {place.openLate && <span className="badge night">🌙 Abre tarde</span>}
            {place.deletedAt && <span className="badge inactive">En la papelera</span>}
          </div>
          <h1>{place.name}</h1>
          <p className="detail-desc">{place.description}</p>
          <dl className="stats">
            <div>
              <dt>Puntuación</dt>
              <dd>
                <Rating value={place.rating} />
              </dd>
            </div>
            <div>
              <dt>Precio</dt>
              <dd className="xp-text">{priceLabel(place.priceLevel)}</dd>
            </div>
            <div>
              <dt>Barrio</dt>
              <dd>📍 {place.neighborhood}</dd>
            </div>
            <div>
              <dt>Dirección</dt>
              <dd>{place.address}</dd>
            </div>
          </dl>
          <div className="detail-actions">
            <a className="btn" href={mapsUrl} target="_blank" rel="noreferrer">
              🗺️ Ver en el mapa
            </a>
            {place.website && (
              <a className="btn btn-ghost" href={place.website} target="_blank" rel="noreferrer">
                Sitio web ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
