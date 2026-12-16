import { randomUUID } from "node:crypto";
import { Booking } from "../models/Booking.js";
import { Listing } from "../models/Listing.js";
import { User } from "../models/User.js";
import { hashPassword, signToken, verifyPassword, verifyToken } from "../utils/auth.js";
import { AppError } from "../utils/http.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function obj(v) {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    throw new AppError(400, "Invalid request body");
  }
  return v;
}

const text = (v) => (typeof v === "string" ? v.trim() : "");

function fail(fields) {
  throw new AppError(400, "Please fix the highlighted fields", fields);
}

export function toPublicUser(u) {
  const plain = typeof u.toObject === "function" ? u.toObject() : u;
  const { passwordHash: _omit, _id: _mongoId, wishlist: _wl, ...rest } = plain;
  return rest;
}

function cleanDoc(doc) {
  const plain = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const { _id: _mongoId, ...rest } = plain;
  return rest;
}

// ---------- listings ----------
export async function listListings({ q = "", category = "All" } = {}) {
  const filter = {};
  if (category && category !== "All") {
    filter.category = category;
  }
  const docs = await Listing.find(filter).sort({ order: 1 }).lean();
  const clean = docs.map(({ _id, ...rest }) => rest);
  const query = text(q).toLowerCase();
  if (!query) return clean;
  return clean.filter((l) =>
    `${l.title} ${l.neighborhood} ${l.city} ${l.category} ${l.description}`.toLowerCase().includes(query),
  );
}

export async function getListingById(id) {
  const doc = await Listing.findOne({ id: text(id) }).lean();
  if (!doc) throw new AppError(404, "Listing not found");
  const { _id, ...rest } = doc;
  return rest;
}

// ---------- auth ----------
export async function registerUser(input) {
  const b = obj(input);
  const name = text(b.name);
  const email = text(b.email).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  const phone = text(b.phone);
  const role = b.role === "owner" ? "owner" : "tenant";

  const fields = {};
  if (name.length < 2 || name.length > 80) fields.name = "Enter your full name (2–80 characters)";
  if (!EMAIL_RE.test(email) || email.length > 254) fields.email = "Enter a valid email address";
  if (password.length < 8 || password.length > 128) fields.password = "Use 8–128 characters";
  if (phone && !/^[+()\-\d\s]{7,20}$/.test(phone)) fields.phone = "Enter a valid phone number";
  if (Object.keys(fields).length) fail(fields);

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new AppError(409, "An account with this email already exists", { email: "Already registered" });
  }

  const passwordHash = await hashPassword(password);
  const record = await User.create({
    id: randomUUID(),
    name,
    email,
    passwordHash,
    role,
    ...(phone ? { phone } : {}),
    wishlist: [],
    createdAt: new Date().toISOString(),
  });

  return { user: toPublicUser(record), token: signToken(record.id, record.role) };
}

let dummyHash;
export async function loginUser(input) {
  const b = obj(input);
  const email = text(b.email).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";

  const user = await User.findOne({ email }).lean();
  dummyHash ??= hashPassword("not-a-real-password");
  const ok = await verifyPassword(password, user?.passwordHash ? user.passwordHash : await dummyHash);
  if (!user || !ok) throw new AppError(401, "Incorrect email or password");

  return {
    user: toPublicUser(user),
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
    token: signToken(user.id, user.role),
  };
}

export async function userFromToken(token) {
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await User.findOne({ id: payload.sub }).lean();
  if (!user) return null;
  return {
    user: toPublicUser(user),
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
  };
}

// ---------- wishlist ----------
export async function getWishlist(userId) {
  const user = await User.findOne({ id: userId }).select("wishlist").lean();
  return Array.isArray(user?.wishlist) ? user.wishlist : [];
}

export async function toggleWishlist(userId, input) {
  const listingId = text(obj(input).listingId);
  const exists = await Listing.exists({ id: listingId });
  if (!exists) throw new AppError(404, "Listing not found");

  const user = await User.findOne({ id: userId });
  if (!user) throw new AppError(401, "Please sign in to continue");

  const current = new Set(user.wishlist ?? []);
  const saved = !current.has(listingId);
  if (saved) current.add(listingId);
  else current.delete(listingId);

  user.wishlist = [...current];
  await user.save();
  return { saved, wishlist: user.wishlist };
}

// ---------- bookings ----------
function isRealDate(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const parsed = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === d;
}

export async function createBooking(userId, input) {
  const b = obj(input);
  const listing = await Listing.findOne({ id: text(b.listingId) }).lean();
  if (!listing) throw new AppError(404, "Listing not found");

  const type = b.type === "instant" ? "instant" : b.type === "tour" ? "tour" : null;
  const name = text(b.name);
  const email = text(b.email).toLowerCase();
  const phone = text(b.phone);
  const message = text(b.message);
  const moveInDate = text(b.moveInDate);

  const fields = {};
  if (!type) fields.type = "Choose a tour or an instant booking";
  if (name.length < 2 || name.length > 80) fields.name = "Enter your full name";
  if (!EMAIL_RE.test(email)) fields.email = "Enter a valid email address";
  if (phone && !/^[+()\-\d\s]{7,20}$/.test(phone)) fields.phone = "Enter a valid phone number";
  if (message.length > 500) fields.message = "Keep it under 500 characters";

  const earliest = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  if (!isRealDate(moveInDate)) fields.moveInDate = "Pick a valid date";
  else if (moveInDate < earliest) fields.moveInDate = "Move-in date can't be in the past";
  if (Object.keys(fields).length || !type) fail(fields);

  const doc = await Booking.create({
    id: randomUUID(),
    userId,
    listingId: listing.id,
    listingTitle: listing.title,
    listingLocation: `${listing.neighborhood}, ${listing.city}`,
    monthlyRent: listing.rent,
    type,
    status: type === "instant" ? "confirmed" : "pending",
    name,
    email,
    ...(phone ? { phone } : {}),
    moveInDate,
    ...(message ? { message } : {}),
    createdAt: new Date().toISOString(),
  });

  return cleanDoc(doc);
}

export async function listBookings(userId) {
  const docs = await Booking.find({ userId }).sort({ createdAt: -1 }).lean();
  return docs.map(({ _id, ...rest }) => rest);
}

export async function cancelBooking(userId, bookingId) {
  const booking = await Booking.findOne({ id: bookingId, userId });
  if (!booking) throw new AppError(404, "Booking not found");
  if (booking.status === "cancelled") throw new AppError(409, "This booking is already cancelled");
  booking.status = "cancelled";
  await booking.save();
  return cleanDoc(booking);
}
