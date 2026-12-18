import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ActionButton from "../components/ActionButton.jsx";
import AuthShell from "../components/AuthShell.jsx";
import Field from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { ApiError } from "../lib/api.js";
import { safeNext } from "../lib/format.js";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(next, { replace: true });
  }, [loading, user, next, navigate]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      push("Welcome back");
      navigate(next, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Network problem — please try again.");
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your saved homes and bookings."
      footer={
        <>
          New to RENT nest?{" "}
          <Link to={`/register?next=${encodeURIComponent(next)}`} className="auth-link">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="auth-form">
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p role="alert" className="alert-error">
            {error}
          </p>
        )}
        <ActionButton type="submit" variant="primary" phase={busy ? "loading" : "idle"} idle="Sign in" done="" />
      </form>
    </AuthShell>
  );
}
