import { Link, useNavigate } from "react-router-dom";
import { HeartIcon } from "../components/Icons.jsx";
import PropertyCard from "../components/PropertyCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useListings } from "../hooks/useListings.js";

export default function WishlistPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, wishlist, toggleWishlist } = useAuth();
  const { listings, loading: listLoading } = useListings();

  const saved = listings.filter((l) => wishlist.has(l.id));
  const loading = authLoading || listLoading;

  return (
    <main className="container page-main">
      <h1 className="page-heading">Your wishlist</h1>

      {loading ? (
        <div className="cards-grid-3 mt-24">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton skeleton-card" />
          ))}
        </div>
      ) : !user ? (
        <div className="empty-state mt-24">
          <HeartIcon size={40} className="empty-icon" />
          <h2>Sign in to see your saved homes</h2>
          <p>Your wishlist is stored in your account, so it follows you across devices.</p>
          <div className="empty-actions">
            <Link to="/login?next=/wishlist" className="btn-dark-pill">
              Sign in
            </Link>
            <Link to="/register?next=/wishlist" className="btn-outline-pill">
              Create account
            </Link>
          </div>
        </div>
      ) : saved.length === 0 ? (
        <div className="empty-state mt-24">
          <HeartIcon size={40} className="empty-icon" />
          <h2>Nothing saved yet</h2>
          <p>Tap the heart on any home to keep it here.</p>
          <Link to="/listings" className="btn-accent-pill mt-20">
            Explore homes
          </Link>
        </div>
      ) : (
        <>
          <p className="wishlist-count">
            {saved.length} saved {saved.length === 1 ? "home" : "homes"}
          </p>
          <div className="cards-grid-3 mt-24">
            {saved.map((l) => (
              <PropertyCard
                key={l.id}
                listing={l}
                saved
                onToggleSave={toggleWishlist}
                onOpen={(x) => navigate(`/listings/${x.id}`)}
                actionLabel="View home"
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
