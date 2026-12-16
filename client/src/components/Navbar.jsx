import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { HeartIcon, HomeIcon, LogOutIcon, MenuIcon, XIcon } from "./Icons.jsx";

export default function Navbar() {
  const { user, loading, wishlist, logout } = useAuth();
  const { push } = useToast();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/listings", label: "Explore" },
    { href: "/wishlist", label: "Wishlist" },
    ...(user
      ? [{ href: "/account", label: "My account" }]
      : [{ href: "/register?role=owner", label: "List a property" }]),
  ];

  const signOut = async () => {
    await logout();
    setOpen(false);
    push("Signed out");
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="RENT nest home">
          <span className="brand-badge">
            <HomeIcon size={20} />
          </span>
          <span className="brand-text">
            <strong>RENT</strong>
            <em> nest</em>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map((l) => {
            const active = pathname === l.href.split("?")[0];
            return (
              <Link key={l.href} to={l.href} className={`nav-link${active ? " active" : ""}`}>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Link
            to="/wishlist"
            className="icon-circle-btn relative"
            aria-label={`Wishlist, ${wishlist.size} saved`}
          >
            <HeartIcon size={18} />
            {wishlist.size > 0 && <span className="badge-count">{wishlist.size}</span>}
          </Link>

          <div className="nav-auth-desktop">
            {loading ? (
              <div className="skeleton skeleton-pill" />
            ) : user ? (
              <>
                <Link to="/account" className="user-pill">
                  <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
                  <span>{user.name.split(" ")[0]}</span>
                </Link>
                <button type="button" onClick={signOut} aria-label="Sign out" className="icon-ghost-btn">
                  <LogOutIcon size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn-dark-pill">
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="icon-circle-btn nav-mobile-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <XIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-menu">
          <div className="mobile-menu-inner">
            {links.map((l) => (
              <Link key={l.href} to={l.href} onClick={() => setOpen(false)} className="mobile-link">
                {l.label}
              </Link>
            ))}
            {!loading &&
              (user ? (
                <button type="button" onClick={signOut} className="mobile-link mobile-link-btn">
                  Sign out ({user.name.split(" ")[0]})
                </button>
              ) : (
                <div className="mobile-auth-row">
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-outline-rect flex-1">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-dark-rect flex-1">
                    Get started
                  </Link>
                </div>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}
