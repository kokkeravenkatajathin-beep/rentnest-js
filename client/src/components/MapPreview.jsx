import { fmt } from "../lib/format.js";

const short = (n) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : fmt(n));

export default function MapPreview({ listings, hoveredId, onHover, onOpen }) {
  return (
    <div className="map-preview">
      <svg className="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="100" fill="#EEF2EE" />
        <path d="M0 88 C20 80 35 94 55 86 S85 90 100 82 L100 100 L0 100Z" fill="#CFE3EE" />
        <rect x="58" y="8" width="22" height="14" rx="2" fill="#D6E8D0" />
        <rect x="6" y="46" width="16" height="12" rx="2" fill="#D6E8D0" />
        <g stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M0 22 L100 30" />
          <path d="M0 52 L100 46" />
          <path d="M0 76 L100 70" />
          <path d="M24 0 L30 100" />
          <path d="M50 0 L46 100" />
          <path d="M78 0 L84 100" />
        </g>
        <g stroke="#FFFFFF" strokeWidth="0.7" fill="none" opacity="0.8">
          <path d="M0 38 L100 40" />
          <path d="M0 64 L100 60" />
          <path d="M12 0 L14 100" />
          <path d="M38 0 L40 100" />
          <path d="M64 0 L62 100" />
          <path d="M92 0 L94 100" />
        </g>
      </svg>

      {listings.map((l) => {
        const active = hoveredId === l.id;
        return (
          <button
            key={l.id}
            type="button"
            onMouseEnter={() => onHover(l.id)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onOpen(l)}
            style={{ left: `${l.pin.x}%`, top: `${l.pin.y}%`, zIndex: active ? 20 : 10 }}
            className={`map-pin${active ? " active" : ""}`}
            aria-label={`${l.title}, ${fmt(l.rent)} per month`}
          >
            {short(l.rent)}
          </button>
        );
      })}

      <div className="map-caption">
        Stylised preview · {listings.length} {listings.length === 1 ? "home" : "homes"}
      </div>
    </div>
  );
}
