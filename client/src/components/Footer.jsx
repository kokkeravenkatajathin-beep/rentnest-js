import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© 2026 RENT nest · Verified homes, honest listings.</p>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/listings">Explore</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/register?role=owner">List a property</Link>
        </nav>
      </div>
    </footer>
  );
}
