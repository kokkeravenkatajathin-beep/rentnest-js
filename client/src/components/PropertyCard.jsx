import { useState } from "react";
import { fmt } from "../lib/format.js";
import {
  BathIcon,
  BedDoubleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  MapPinIcon,
  MaximizeIcon,
  ShieldCheckIcon,
  StarIcon,
} from "./Icons.jsx";

export default function PropertyCard({
  listing: l,
  saved,
  highlighted = false,
  onToggleSave,
  onOpen,
  onHover,
  actionLabel = "Quick View",
}) {
  const [idx, setIdx] = useState(0);

  const step = (e, dir) => {
    e.stopPropagation();
    setIdx((i) => (i + dir + l.images.length) % l.images.length);
  };

  return (
    <article
      onMouseEnter={() => onHover?.(l.id)}
      onMouseLeave={() => onHover?.(null)}
      onClick={() => onOpen(l)}
      className={`property-card${highlighted ? " is-highlighted" : ""}`}
    >
      <div className="property-media">
        <img
          src={l.images[idx]}
          alt={`${l.title} — photo ${idx + 1}`}
          className="property-img"
          loading="lazy"
        />
        <div className="property-img-gradient" />

        {l.verified && (
          <span className="verified-pill">
            <ShieldCheckIcon size={14} /> Verified
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(l);
          }}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={saved}
          className="save-btn"
        >
          <HeartIcon size={18} filled={saved} className={saved ? "heart-saved" : "heart-idle"} />
        </button>

        <div className="carousel-arrows">
          <button type="button" onClick={(e) => step(e, -1)} aria-label="Previous photo" className="carousel-btn">
            <ChevronLeftIcon size={16} />
          </button>
          <button type="button" onClick={(e) => step(e, 1)} aria-label="Next photo" className="carousel-btn">
            <ChevronRightIcon size={16} />
          </button>
        </div>

        <div className="carousel-dots">
          {l.images.map((_, i) => (
            <span key={i} className={`carousel-dot${i === idx ? " active" : ""}`} />
          ))}
        </div>
      </div>

      <div className="property-body">
        <div className="property-top-row">
          <h3 className="property-title">{l.title}</h3>
          <span className="property-rating">
            <StarIcon size={14} className="star-icon" />
            {l.rating.toFixed(1)}
            <span className="rating-count">({l.reviews})</span>
          </span>
        </div>

        <p className="property-location">
          <MapPinIcon size={14} /> {l.neighborhood}, {l.city}
        </p>

        <div className="property-specs">
          <span>
            <BedDoubleIcon size={16} className="spec-icon" />
            {l.beds === 0 ? "Studio" : `${l.beds} bd`}
          </span>
          <span>
            <BathIcon size={16} className="spec-icon" />
            {l.baths} ba
          </span>
          <span>
            <MaximizeIcon size={16} className="spec-icon" />
            {l.sqft.toLocaleString()} sqft
          </span>
        </div>

        <div className="property-amenities">
          {l.amenities.slice(0, 3).map((a) => (
            <span key={a} className="amenity-chip">
              {a}
            </span>
          ))}
        </div>

        <div className="property-footer">
          <div>
            <span className="property-price">{fmt(l.rent)}</span>
            <span className="property-price-unit"> / month</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(l);
            }}
            className="card-action-btn"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
