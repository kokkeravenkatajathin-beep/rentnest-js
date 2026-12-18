import { Link } from "react-router-dom";
import { HomeIcon } from "./Icons.jsx";

export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <main className="auth-shell">
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-box">
        <div className="auth-header">
          <Link to="/" className="auth-logo" aria-label="RENT nest home">
            <HomeIcon size={24} />
          </Link>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>
        <div className="auth-card">{children}</div>
        <p className="auth-footer">{footer}</p>
      </div>
    </main>
  );
}
