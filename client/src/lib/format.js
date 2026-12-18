export const categories = ["All", "Apartments", "Lofts", "Villas", "Studios"];

export const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

/** Only allow same-site relative redirects after sign-in. */
export function safeNext(value) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}
