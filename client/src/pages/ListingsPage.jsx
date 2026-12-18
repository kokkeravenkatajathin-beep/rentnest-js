import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FilterBar from "../components/FilterBar.jsx";
import { SearchIcon, SearchXIcon } from "../components/Icons.jsx";
import MapPreview from "../components/MapPreview.jsx";
import PropertyCard from "../components/PropertyCard.jsx";
import QuickViewDrawer from "../components/QuickViewDrawer.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useListings } from "../hooks/useListings.js";
import { categories } from "../lib/format.js";

const PRICE_CEILING = 15000;

export default function ListingsPage() {
  const [params] = useSearchParams();
  const { wishlist, toggleWishlist } = useAuth();
  const { listings, loading, error } = useListings();

  const initialCategory = categories.find((c) => c === params.get("category")) ?? "All";
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(PRICE_CEILING);
  const [beds, setBeds] = useState(null);
  const [view, setView] = useState("grid");
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((l) => {
      if (category !== "All" && l.category !== category) return false;
      if (l.rent > maxPrice) return false;
      if (beds !== null && (beds === 4 ? l.beds < 4 : l.beds !== beds)) return false;
      if (q) {
        const hay = `${l.title} ${l.neighborhood} ${l.city} ${l.category} ${l.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, query, category, maxPrice, beds]);

  const dirty = category !== "All" || maxPrice !== PRICE_CEILING || beds !== null || query !== "";

  const reset = () => {
    setCategory("All");
    setMaxPrice(PRICE_CEILING);
    setBeds(null);
    setQuery("");
  };

  const close = useCallback(() => setOpen(null), []);

  const cards = filtered.map((l) => (
    <PropertyCard
      key={l.id}
      listing={l}
      saved={wishlist.has(l.id)}
      highlighted={hovered === l.id}
      onToggleSave={toggleWishlist}
      onOpen={setOpen}
      onHover={setHovered}
    />
  ));

  return (
    <>
      <section className="explore-header">
        <div className="container explore-header-inner">
          <h1 className="page-heading">Explore homes</h1>
          <label className="explore-search-box">
            <SearchIcon size={20} className="muted-icon" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by neighborhood, city or style…"
              aria-label="Search listings"
            />
          </label>
        </div>
      </section>

      <FilterBar
        category={category}
        setCategory={setCategory}
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        beds={beds}
        setBeds={setBeds}
        view={view}
        setView={setView}
        priceCeiling={PRICE_CEILING}
        onReset={reset}
        dirty={dirty}
      />

      <main className="container page-main">
        <div className="results-bar">
          <h2>
            {filtered.length} {filtered.length === 1 ? "home" : "homes"} available
          </h2>
          <span className="saved-count">{wishlist.size} saved</span>
        </div>

        {error && (
          <p role="alert" className="alert-error">
            {error}
          </p>
        )}

        {loading ? (
          <div className="cards-grid-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <SearchXIcon size={40} className="empty-icon" />
            <h3>No homes match those filters</h3>
            <p>Try widening your price range or clearing a filter.</p>
            <button type="button" onClick={reset} className="btn-dark-pill mt-20">
              Reset filters
            </button>
          </div>
        ) : view === "grid" ? (
          <div className="cards-grid-3">{cards}</div>
        ) : (
          <div className="split-map-layout">
            <div className="cards-grid-2">{cards}</div>
            <div className="split-map-col">
              <MapPreview listings={filtered} hoveredId={hovered} onHover={setHovered} onOpen={setOpen} />
            </div>
          </div>
        )}
      </main>

      <QuickViewDrawer
        listing={open}
        saved={open ? wishlist.has(open.id) : false}
        onClose={close}
        onToggleSave={toggleWishlist}
      />
    </>
  );
}
