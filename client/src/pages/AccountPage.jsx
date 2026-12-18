import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  MapPinIcon,
  XCircleIcon,
  ZapIcon,
} from "../components/Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api, ApiError } from "../lib/api.js";
import { fmt } from "../lib/format.js";

const statusStyle = {
  pending: { label: "Pending", cls: "status-pending", Icon: ClockIcon },
  confirmed: { label: "Confirmed", cls: "status-confirmed", Icon: CheckCircle2Icon },
  cancelled: { label: "Cancelled", cls: "status-cancelled", Icon: XCircleIcon },
};

const prettyDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function AccountPage() {
  const { user, loading, wishlist } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (!loading && !user) navigate("/login?next=/account", { replace: true });
  }, [loading, user, navigate]);

  const load = useCallback(async () => {
    try {
      const d = await api("/api/bookings");
      setBookings(d.bookings);
    } catch {
      setError("We couldn't load your bookings. Please refresh.");
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  async function cancel(id) {
    setCancelling(id);
    try {
      const { booking } = await api(`/api/bookings/${id}`, {
        method: "PATCH",
        body: { action: "cancel" },
      });
      setBookings((list) => list?.map((b) => (b.id === id ? booking : b)) ?? null);
      push("Booking cancelled");
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't cancel — please try again");
    } finally {
      setCancelling(null);
    }
  }

  if (loading || !user) {
    return (
      <main className="account-container">
        <div className="skeleton account-skeleton" />
      </main>
    );
  }

  return (
    <main className="account-container">
      <div className="account-profile-card">
        <div className="account-identity">
          <span className="account-avatar">{user.name.charAt(0).toUpperCase()}</span>
          <div>
            <h1 className="account-name">{user.name}</h1>
            <p className="account-email">{user.email}</p>
            <span className="account-role-pill">
              {user.role === "owner" ? "Property owner" : user.role}
            </span>
          </div>
        </div>
        <div className="account-stats">
          <div>
            <p className="stat-num">{bookings?.length ?? "–"}</p>
            <p className="stat-label">Requests</p>
          </div>
          <Link to="/wishlist" className="stat-link">
            <p className="stat-num">{wishlist.size}</p>
            <p className="stat-label">Saved</p>
          </Link>
        </div>
      </div>

      <h2 className="account-section-title">Your tours and bookings</h2>

      {error && (
        <p role="alert" className="alert-error mt-16">
          {error}
        </p>
      )}

      {bookings === null && !error ? (
        <div className="bookings-skeleton-list">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton booking-row-skeleton" />
          ))}
        </div>
      ) : bookings && bookings.length === 0 ? (
        <div className="empty-state mt-20">
          <CalendarDaysIcon size={40} className="empty-icon" />
          <h3>No requests yet</h3>
          <p>When you book a tour or an instant stay, it shows up here.</p>
          <Link to="/listings" className="btn-accent-pill mt-20">
            Explore homes
          </Link>
        </div>
      ) : (
        <ul className="bookings-list">
          {bookings?.map((b) => {
            const s = statusStyle[b.status] || statusStyle.pending;
            return (
              <li key={b.id} className="booking-card">
                <div className="booking-card-top">
                  <div>
                    <Link to={`/listings/${b.listingId}`} className="booking-listing-link">
                      {b.listingTitle}
                    </Link>
                    <p className="booking-location">
                      <MapPinIcon size={14} /> {b.listingLocation}
                    </p>
                  </div>
                  <span className={`booking-status-pill ${s.cls}`}>
                    <s.Icon size={14} /> {s.label}
                  </span>
                </div>

                <div className="booking-meta-row">
                  <span className="booking-type">
                    {b.type === "instant" ? (
                      <ZapIcon size={16} className="accent-icon" />
                    ) : (
                      <CalendarDaysIcon size={16} className="accent-icon" />
                    )}
                    {b.type === "instant" ? "Instant booking" : "Tour request"}
                  </span>
                  <span>Move-in {prettyDate(b.moveInDate)}</span>
                  <span>{fmt(b.monthlyRent)}/mo</span>
                  <span className="booking-created">Requested {prettyDate(b.createdAt.slice(0, 10))}</span>
                </div>

                {b.message && <p className="booking-message">“{b.message}”</p>}

                {b.status !== "cancelled" && (
                  <div className="booking-card-actions">
                    <button
                      type="button"
                      onClick={() => cancel(b.id)}
                      disabled={cancelling === b.id}
                      className="cancel-btn"
                    >
                      {cancelling === b.id ? "Cancelling…" : "Cancel request"}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
