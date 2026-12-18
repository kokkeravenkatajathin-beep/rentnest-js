import { categories, fmt } from "../lib/format.js";
import { LayoutGridIcon, MapIcon, RotateCcwIcon, SlidersHorizontalIcon } from "./Icons.jsx";

const bedOptions = [
  { label: "Any", value: null },
  { label: "Studio", value: 0 },
  { label: "1", value: 1 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4+", value: 4 },
];

export default function FilterBar(p) {
  return (
    <div className="filter-bar">
      <div className="container">
        <div className="filter-top-row">
          <div className="category-tabs no-scrollbar" role="tablist" aria-label="Property category">
            {categories.map((c) => {
              const active = p.category === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => p.setCategory(c)}
                  className={`category-pill${active ? " active" : ""}`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <div className="view-switcher" role="group" aria-label="View mode">
            {[
              { id: "grid", label: "Grid", Icon: LayoutGridIcon },
              { id: "map", label: "Split Map", Icon: MapIcon },
            ].map(({ id, label, Icon }) => {
              const active = p.view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => p.setView(id)}
                  aria-pressed={active}
                  className={`view-pill${active ? " active" : ""}`}
                >
                  <Icon size={16} />
                  <span className="hide-xs">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-bottom-row">
          <div className="price-filter">
            <SlidersHorizontalIcon size={16} className="muted-icon" />
            <label htmlFor="price" className="price-label">
              Up to <strong>{fmt(p.maxPrice)}</strong>/mo
            </label>
            <input
              id="price"
              type="range"
              min={1500}
              max={p.priceCeiling}
              step={250}
              value={p.maxPrice}
              onChange={(e) => p.setMaxPrice(Number(e.target.value))}
              className="price-range"
            />
          </div>

          <div className="beds-filter">
            <span className="beds-label">Bedrooms</span>
            <div className="beds-options no-scrollbar">
              {bedOptions.map((o) => {
                const active = p.beds === o.value;
                return (
                  <button
                    key={o.label}
                    type="button"
                    onClick={() => p.setBeds(o.value)}
                    aria-pressed={active}
                    className={`bed-pill${active ? " active" : ""}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>

          {p.dirty && (
            <button type="button" onClick={p.onReset} className="reset-btn">
              <RotateCcwIcon size={14} /> Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
