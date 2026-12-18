import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BookingForm from "../components/BookingForm.jsx";
import {
  ArrowLeftIcon,
  BathIcon,
  BedDoubleIcon,
  CheckIcon,
  HeartIcon,
  MapPinIcon,
  MaximizeIcon,
  ShieldCheckIcon,
  StarIcon,
} from "../components/Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../lib/api.js";
import { fmt } from "../lib/format.js";

export default function ListingDetailPage() {
  const { id } = useParams();
  const { wishlist, toggleWishlist } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    api(`/api/listings/${encodeURIComponent(id)}`)
      .then((d) => {
        if (active) setListing(d.listing);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="container page-main">
        <div className="skeleton detail-skeleton" />
      </main>
    );
  }

  if (notFound || !listing) {
    return (
      <main className="container page-main">
        <div className="empty-state">
          <h2>Home not found</h2>
          <p>This listing may have been removed or the URL is incorrect.</p>
          <Link to="/listings" className="btn-accent-pill mt-20">
            Explore all homes
          </Link>
        </div>
      </main>
    );
  }

  const l = listing;
  const saved = wishlist.has(l.id);

  return (
    <main className="container detail-page">
      <Link to="/listings" className="back-link">
        <ArrowLeftIcon size={16} /> Back to all homes
      </Link>

      <div className="detail-header">
        <div>
          <h1 className="detail-title">{l.title}</h1>
          <div className="detail-meta">
            <span>
              <MapPinIcon size={16} /> {l.neighborhood}, {l.city}
            </span>
            <span className="detail-rating">
              <StarIcon size={16} className="star-icon" />
              {l.rating.toFixed(1)} <span className="rating-count">({l.reviews} reviews)</span>
            </span>
            {l.verified && (
              <span className="verified-tag">
                <ShieldCheckIcon size={14} /> Verified owner
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(l)}
          aria-pressed={saved}
          className="detail-save-btn"
        >
          <HeartIcon size={16} filled={saved} className={saved ? "heart-saved" : "heart-idle"} />
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>

      <div className="detail-gallery">
        {l.images.map((src, i) => (
          <div key={src} className={`detail-gallery-item${i === 0 ? " is-hero" : ""}`}>
            <img src={src} alt={`${l.title} photo ${i + 1}`} />
          </div>
        ))}
      </div>

      <div className="detail-layout">
        <div className="detail-info">
          <div className="spec-boxes-3 detail-specs">
            {[
              { Icon: BedDoubleIcon, v: l.beds === 0 ? "Studio" : `${l.beds} Beds` },
              { Icon: BathIcon, v: `${l.baths} Baths` },
              { Icon: MaximizeIcon, v: `${l.sqft.toLocaleString()} sqft` },
            ].map(({ Icon, v }) => (
              <div key={v} className="spec-box">
                <Icon size={20} className="accent-icon" />
                <span>{v}</span>
              </div>
            ))}
          </div>

          <section className="detail-section">
            <h2>About this home</h2>
            <p className="detail-description">{l.description}</p>
            <div className="detail-tags">
              <span>{l.category}</span>
              <span>{l.furnished ? "Furnished" : "Unfurnished"}</span>
              <span>Available {l.available}</span>
            </div>
          </section>

          <section className="detail-section">
            <h2>Amenities</h2>
            <ul className="amenities-grid-3">
              {l.amenities.map((a) => (
                <li key={a}>
                  <CheckIcon size={16} className="accent-icon" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="detail-section">
            <h2>Costs</h2>
            <div className="costs-table">
              <div className="cost-table-row">
                <span>Monthly rent</span>
                <strong>{fmt(l.rent)}</strong>
              </div>
              <div className="cost-table-row">
                <span>Security deposit</span>
                <strong>{fmt(l.deposit)}</strong>
              </div>
              <div className="cost-table-row">
                <span>Maintenance</span>
                <strong>{fmt(l.maintenance)} / mo</strong>
              </div>
              <div className="cost-table-row is-total">
                <span>Due at move-in</span>
                <strong>{fmt(l.rent + l.deposit)}</strong>
              </div>
            </div>
          </section>
        </div>

        <aside className="detail-sidebar">
          <BookingForm listing={l} />
        </aside>
      </div>
    </main>
  );
}
