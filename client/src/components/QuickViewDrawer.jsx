import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fmt } from "../lib/format.js";
import BookingForm from "./BookingForm.jsx";
import {
  ArrowUpRightIcon,
  BathIcon,
  BedDoubleIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  MapPinIcon,
  MaximizeIcon,
  ShieldCheckIcon,
  StarIcon,
  XIcon,
} from "./Icons.jsx";

export default function QuickViewDrawer({ listing: l, saved, onClose, onToggleSave }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [l?.id]);

  useEffect(() => {
    if (!l) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [l, onClose]);

  if (!l) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={l.title} className="drawer-panel">
        <div className="drawer-topbar">
          <Link to={`/listings/${l.id}`} onClick={onClose} className="drawer-full-link">
            Open full page <ArrowUpRightIcon size={16} />
          </Link>
          <button type="button" onClick={onClose} aria-label="Close" className="drawer-close-btn">
            <XIcon size={20} />
          </button>
        </div>

        <div className="drawer-scroll">
          <div className="drawer-gallery">
            <img src={l.images[idx]} alt={`${l.title} photo ${idx + 1}`} className="drawer-img" />
            <div className="drawer-arrows">
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + l.images.length) % l.images.length)}
                aria-label="Previous photo"
                className="drawer-arrow-btn"
              >
                <ChevronLeftIcon size={20} />
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % l.images.length)}
                aria-label="Next photo"
                className="drawer-arrow-btn"
              >
                <ChevronRightIcon size={20} />
              </button>
            </div>
          </div>

          <div className="drawer-content">
            <div>
              <div className="drawer-title-row">
                <h2 className="drawer-title">{l.title}</h2>
                <button
                  type="button"
                  onClick={() => onToggleSave(l)}
                  aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  className="drawer-save-btn"
                >
                  <HeartIcon size={20} filled={saved} className={saved ? "heart-saved" : "heart-idle"} />
                </button>
              </div>
              <p className="drawer-location">
                <MapPinIcon size={16} /> {l.neighborhood}, {l.city}
              </p>
              <div className="drawer-badges">
                <span className="drawer-rating">
                  <StarIcon size={16} className="star-icon" />
                  {l.rating.toFixed(1)} <span className="rating-count">· {l.reviews} reviews</span>
                </span>
                {l.verified && (
                  <span className="verified-tag">
                    <ShieldCheckIcon size={14} /> Verified owner
                  </span>
                )}
                <span className="neutral-tag">{l.furnished ? "Furnished" : "Unfurnished"}</span>
              </div>
            </div>

            <div className="spec-boxes-3">
              {[
                { Icon: BedDoubleIcon, v: l.beds === 0 ? "Studio" : `${l.beds} Beds` },
                { Icon: BathIcon, v: `${l.baths} Baths` },
                { Icon: MaximizeIcon, v: `${l.sqft.toLocaleString()} sqft` },
              ].map(({ Icon, v }) => (
                <div key={v} className="spec-box spec-box-muted">
                  <Icon size={20} className="accent-icon" />
                  <span>{v}</span>
                </div>
              ))}
            </div>

            <p className="drawer-description">{l.description}</p>

            <div>
              <h3 className="drawer-section-label">Amenities</h3>
              <ul className="amenities-grid-2">
                {l.amenities.map((a) => (
                  <li key={a}>
                    <CheckIcon size={16} className="accent-icon" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cost-summary-box">
              <div className="cost-row">
                <span>Monthly rent</span>
                <strong>{fmt(l.rent)}</strong>
              </div>
              <div className="cost-row">
                <span>Security deposit</span>
                <strong>{fmt(l.deposit)}</strong>
              </div>
              <div className="cost-row">
                <span>Maintenance</span>
                <strong>{fmt(l.maintenance)} / mo</strong>
              </div>
              <div className="cost-row">
                <span>Available</span>
                <strong>{l.available}</strong>
              </div>
            </div>

            <BookingForm listing={l} />
          </div>
        </div>
      </aside>
    </>
  );
}
