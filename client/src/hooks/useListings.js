import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

/** Fetches all listings from MongoDB via the Express API. */
export function useListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/api/listings")
      .then((d) => {
        if (active) setListings(d.listings || []);
      })
      .catch(() => {
        if (active) setError("Could not load listings from the server.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { listings, loading, error };
}
