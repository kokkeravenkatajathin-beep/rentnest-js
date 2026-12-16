import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api, ApiError } from "../lib/api.js";
import { fmt } from "../lib/format.js";
import ActionButton from "./ActionButton.jsx";
import Field from "./Field.jsx";
import { CalendarCheckIcon, ZapIcon } from "./Icons.jsx";

const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function BookingForm({ listing }) {
  const { user, loading } = useAuth();
  const { push } = useToast();
  const { pathname } = useLocation();
  const formRef = useRef(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState({ tour: "idle", instant: "idle" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [last, setLast] = useState(null);

  useEffect(() => {
    if (user) {
      setName((n) => n || user.name);
      setEmail((e) => e || user.email);
      setPhone((p) => p || user.phone || "");
    }
  }, [user]);

  async function submit(type) {
    setErrors({});
    setFormError("");
    setPhase((p) => ({ ...p, [type]: "loading" }));
    try {
      const { booking } = await api("/api/bookings", {
        body: { listingId: listing.id, type, name, email, phone, moveInDate: date, message },
      });
      setLast(booking);
      setPhase((p) => ({ ...p, [type]: "done" }));
      push(type === "instant" ? "Instant booking confirmed 🎉" : "Tour requested — the owner will confirm shortly");
      setTimeout(() => setPhase((p) => ({ ...p, [type]: "idle" })), 2500);
    } catch (e) {
      setPhase((p) => ({ ...p, [type]: "idle" }));
      if (e instanceof ApiError) {
        setErrors(e.fields);
        setFormError(Object.keys(e.fields).length ? "" : e.message);
      } else {
        setFormError("Network problem — please try again.");
      }
    }
  }

  if (loading) {
    return <div className="skeleton booking-skeleton" />;
  }

  if (!user) {
    const next = encodeURIComponent(pathname);
    return (
      <div className="booking-signin-card">
        <CalendarCheckIcon size={32} className="accent-icon" />
        <h3>Sign in to book a tour</h3>
        <p>Your requests are saved to your account so you can track them.</p>
        <div className="booking-signin-actions">
          <Link to={`/login?next=${next}`} className="btn-dark-rect flex-1">
            Sign in
          </Link>
          <Link to={`/register?next=${next}`} className="btn-outline-rect flex-1">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  const busy = phase.tour === "loading" || phase.instant === "loading";

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        submit("tour");
      }}
      className="booking-form"
    >
      <div className="booking-form-header">
        <h3>
          <CalendarCheckIcon size={20} className="accent-icon" /> Book this home
        </h3>
        <span className="booking-rate">
          <strong>{fmt(listing.rent)}</strong>/mo
        </span>
      </div>

      <Field label="Full name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <Field
        label="Email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Field
        label="Phone (optional)"
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={errors.phone}
      />
      <Field
        label="Preferred move-in date"
        type="date"
        required
        min={localToday()}
        value={date}
        onChange={(e) => setDate(e.target.value)}
        error={errors.moveInDate}
      />

      <div className="field-group">
        <label htmlFor={`msg-${listing.id}`} className="field-label">
          Message to the owner (optional)
        </label>
        <textarea
          id={`msg-${listing.id}`}
          rows={3}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="field-textarea"
        />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>

      {formError && (
        <p role="alert" className="alert-error">
          {formError}
        </p>
      )}

      <div className="booking-buttons">
        <ActionButton
          type="submit"
          variant="primary"
          phase={phase.tour}
          disabled={busy}
          idle={
            <>
              <CalendarCheckIcon size={16} />
              Schedule a Tour
            </>
          }
          done="Tour requested"
        />
        <ActionButton
          variant="dark"
          phase={phase.instant}
          disabled={busy}
          onClick={() => formRef.current?.reportValidity() && submit("instant")}
          idle={
            <>
              <ZapIcon size={16} />
              Instant Book
            </>
          }
          done="Booking confirmed"
        />
      </div>

      {last && (
        <p className="booking-saved-hint">
          Saved. <Link to="/account">View in My account</Link>
        </p>
      )}
    </form>
  );
}
