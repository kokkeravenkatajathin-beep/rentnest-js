import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SearchIcon, ShieldCheckIcon, SparklesIcon } from "./Icons.jsx";

const SCENES = [
  {
    id: "modern-villa",
    label: "Sunlit Glass Villa",
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: "soho-loft",
    label: "Brick SoHo Loft",
    url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: "coastal-pool",
    label: "Coastal Courtyard",
    url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1920&q=85",
  },
];

export default function Hero() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [query, setQuery] = useState("");
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetGx = 50;
    let targetGy = 50;
    let currentGx = 50;
    let currentGy = 50;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      currentGx += (targetGx - currentGx) * 0.1;
      currentGy += (targetGy - currentGy) * 0.1;

      el.style.setProperty("--mx", currentX.toFixed(4));
      el.style.setProperty("--my", currentY.toFixed(4));
      el.style.setProperty("--gx", `${currentGx.toFixed(2)}%`);
      el.style.setProperty("--gy", `${currentGy.toFixed(2)}%`);

      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      targetX = Math.max(-1, Math.min(1, (rx - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, (ry - 0.5) * 2));
      targetGx = Math.max(0, Math.min(100, rx * 100));
      targetGy = Math.max(0, Math.min(100, ry * 100));
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      targetGx = 50;
      targetGy = 50;
    };

    rafId = window.requestAnimationFrame(tick);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  const go = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/listings?q=${encodeURIComponent(q)}` : "/listings");
  };

  return (
    <section ref={heroRef} className="hero">
      {/* Dynamic cursor-reactive photo background layers */}
      <div className="hero-backdrop" aria-hidden="true">
        {SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            className={`hero-bg-image${idx === sceneIndex ? " is-active" : ""}`}
            style={{ backgroundImage: `url("${scene.url}")` }}
          />
        ))}
        <div className="hero-bg-orb hero-bg-orb-emerald" />
        <div className="hero-bg-orb hero-bg-orb-amber" />
        <div className="hero-spotlight" />
        <div className="hero-scrim" />
      </div>

      <div className="container hero-content">
        <div className="hero-copy fade-up">
          <span className="hero-badge">
            <ShieldCheckIcon size={14} /> Every owner personally verified
          </span>
          <h1 className="hero-title">
            Find a home with <span className="hero-title-accent">character</span>, not just square footage.
          </h1>
          <p className="hero-subtitle">
            Hand-picked lofts, villas and studios from verified owners. Tour instantly, message directly, move in
            confidently.
          </p>
        </div>

        <form onSubmit={go} className="hero-search-wrap fade-up-delayed">
          <label className="hero-search-box">
            <SearchIcon size={20} className="hero-search-icon" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by neighborhood, city or style…"
              aria-label="Search listings"
              className="hero-search-input"
            />
            <button type="submit" className="hero-search-btn">
              <SparklesIcon size={16} />
              <span className="hide-xs">Search</span>
            </button>
          </label>
          <p className="hero-hints">Try “SoHo”, “villa”, “Chicago” or “penthouse”</p>
        </form>

        <div className="hero-scene-switcher" role="group" aria-label="Switch background home scene">
          {SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => setSceneIndex(idx)}
              className={`hero-scene-pill${idx === sceneIndex ? " active" : ""}`}
              aria-pressed={idx === sceneIndex}
            >
              {scene.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
