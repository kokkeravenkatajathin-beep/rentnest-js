import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ActionButton from "../components/ActionButton.jsx";
import AuthShell from "../components/AuthShell.jsx";
import Field from "../components/Field.jsx";
import { Building2Icon, KeyRoundIcon } from "../components/Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { ApiError } from "../lib/api.js";
import { safeNext } from "../lib/format.js";

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [role, setRole] = useState(params.get("role") === "owner" ? "owner" : "tenant");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && !busy) navigate(next, { replace: true });
  }, [loading, user, busy, next, navigate]);

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setBusy(true);
    try {
      await register({ name, email, password, phone: phone || undefined, role });
      push("Account created — welcome to RENT nest");
      navigate(role === "owner" ? "/account" : next, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        if (!Object.keys(err.fields).length) setFormError(err.message);
      } else {
        setFormError("Network problem — please try again.");
      }
      setBusy(false);
    }
  }

  const roles = [
    { id: "tenant", label: "I'm looking to rent", hint: "Search and book homes", Icon: KeyRoundIcon },
    { id: "owner", label: "I own property", hint: "List and manage homes", Icon: Building2Icon },
  ];

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save homes, request tours and track your bookings."
      footer={
        <>
          Already have an account?{" "}
          <Link to={`/login?next=${encodeURIComponent(next)}`} className="auth-link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="auth-form">
        <div role="radiogroup" aria-label="Account type" className="role-grid">
          {roles.map(({ id, label, hint, Icon }) => {
            const active = role === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRole(id)}
                className={`role-card${active ? " active" : ""}`}
              >
                <Icon size={20} className={active ? "accent-icon" : "muted-icon"} />
                <p className="role-title">{label}</p>
                <p className="role-hint">{hint}</p>
              </button>
            );
          })}
        </div>

        <Field
          label="Full name"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Field
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <p className="password-hint">At least 8 characters.</p>

        {formError && (
          <p role="alert" className="alert-error">
            {formError}
          </p>
        )}
        <ActionButton type="submit" variant="primary" phase={busy ? "loading" : "idle"} idle="Create account" done="" />
      </form>
    </AuthShell>
  );
}
