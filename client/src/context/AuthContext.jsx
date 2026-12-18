import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function AuthProvider({ children }) {
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [wishlist, setWishlist] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/auth/me")
      .then((d) => {
        setUser(d.user);
        setWishlist(new Set(d.wishlist || []));
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await api("/api/auth/login", { body: { email, password } });
    setUser(d.user);
    setWishlist(new Set(d.wishlist || []));
  }, []);

  const register = useCallback(async (input) => {
    const d = await api("/api/auth/register", { body: input });
    setUser(d.user);
    setWishlist(new Set());
  }, []);

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST", body: {} }).catch(() => undefined);
    setUser(null);
    setWishlist(new Set());
  }, []);

  const toggleWishlist = useCallback(
    async (listing) => {
      if (!user) {
        push("Sign in to save homes to your wishlist");
        navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
        return;
      }
      const had = wishlist.has(listing.id);
      const flip = (set) => {
        const next = new Set(set);
        if (next.has(listing.id)) next.delete(listing.id);
        else next.add(listing.id);
        return next;
      };
      setWishlist(flip);
      try {
        await api("/api/wishlist", { body: { listingId: listing.id } });
        if (had) push("Removed from your wishlist");
        else push(`Saved “${listing.title}”`, "heart");
      } catch {
        setWishlist(flip);
        push("Couldn't update your wishlist — please try again");
      }
    },
    [user, wishlist, push, navigate, location.pathname],
  );

  const value = useMemo(
    () => ({ user, loading, wishlist, login, register, logout, toggleWishlist }),
    [user, loading, wishlist, login, register, logout, toggleWishlist],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
