import { Link, useNavigate } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import {
  ArrowRightIcon,
  Building2Icon,
  CalendarCheckIcon,
  CastleIcon,
  HomeIcon,
  SearchIcon,
  WarehouseIcon,
} from "../components/Icons.jsx";
import PropertyCard from "../components/PropertyCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useListings } from "../hooks/useListings.js";

const styles = [
  { name: "Apartments", blurb: "City living, full service", Icon: Building2Icon },
  { name: "Lofts", blurb: "Height, brick and light", Icon: WarehouseIcon },
  { name: "Villas", blurb: "Space, pools and privacy", Icon: CastleIcon },
  { name: "Studios", blurb: "Compact and considered", Icon: HomeIcon },
];

const steps = [
  {
    Icon: SearchIcon,
    title: "Discover",
    text: "Filter by price, bedrooms and style, or browse the map to find the neighborhood that fits.",
  },
  {
    Icon: CalendarCheckIcon,
    title: "Tour or book",
    text: "Pick a move-in date and request a tour, or lock the place in with an instant booking.",
  },
  {
    Icon: HomeIcon,
    title: "Move in",
    text: "Every owner is verified, every cost is listed up front, and your requests are tracked in your account.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { wishlist, toggleWishlist } = useAuth();
  const { listings, loading } = useListings();

  const featured = listings
    .filter((l) => l.verified)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return (
    <>
      <Hero />

      <section className="container page-section">
        <div className="section-head">
          <div>
            <h2 className="section-title">Featured homes</h2>
            <p className="section-subtitle">Our highest-rated verified listings this month.</p>
          </div>
          <Link to="/listings" className="section-more-link">
            See all homes <ArrowRightIcon size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="cards-grid-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        ) : (
          <div className="cards-grid-3">
            {featured.map((l) => (
              <PropertyCard
                key={l.id}
                listing={l}
                saved={wishlist.has(l.id)}
                onToggleSave={toggleWishlist}
                onOpen={(x) => navigate(`/listings/${x.id}`)}
                actionLabel="View home"
              />
            ))}
          </div>
        )}
      </section>

      <section className="styles-band">
        <div className="container page-section">
          <h2 className="section-title">Browse by style</h2>
          <div className="styles-grid">
            {styles.map(({ name, blurb, Icon }) => (
              <Link key={name} to={`/listings?category=${name}`} className="style-card">
                <span className="style-icon-box">
                  <Icon size={20} />
                </span>
                <h3>{name}</h3>
                <p className="style-blurb">{blurb}</p>
                <p className="style-count">
                  {listings.filter((l) => l.category === name).length} homes
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container page-section">
        <h2 className="section-title">How RENT nest works</h2>
        <div className="steps-grid">
          {steps.map(({ Icon, title, text }, i) => (
            <div key={title} className="step-card">
              <div className="step-head">
                <span className="step-icon-circle">
                  <Icon size={18} />
                </span>
                <span className="step-label">Step {i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container cta-section">
        <div className="cta-banner">
          <div className="cta-glow" aria-hidden="true" />
          <h2>Own a property? List it on RENT nest.</h2>
          <p>Create an owner account to reach serious tenants. Listings go live once our team has verified you.</p>
          <Link to="/register?role=owner" className="cta-btn">
            Create an owner account <ArrowRightIcon size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
