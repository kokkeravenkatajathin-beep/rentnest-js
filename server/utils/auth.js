import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";

export const COOKIE_NAME = "rn_token";
export const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set (16+ characters) in production");
  }
  return "dev-only-secret-change-me-before-deploying";
}

function scrypt(password, salt) {
  return new Promise((resolve, reject) =>
    scryptCb(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

/** Hashes a plaintext password with scrypt and a 16-byte random salt. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

/** Verifies a password against a stored scrypt hash in constant time. */
export async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const [alg, saltHex, keyHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"));
  const expected = Buffer.from(keyHex, "hex");
  return expected.length === key.length && timingSafeEqual(key, expected);
}

const b64 = (s) => Buffer.from(s).toString("base64url");

/** Signs a compact HS256 JWT session token. */
export function signToken(sub, role, now = Date.now()) {
  const header = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ sub, role, exp: Math.floor(now / 1000) + SESSION_SECONDS }));
  const sig = createHmac("sha256", secret()).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${sig}`;
}

/** Verifies an HS256 JWT token signature and expiration. */
export function verifyToken(token, now = Date.now()) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [h, b, s] = parts;
  const expected = createHmac("sha256", secret()).update(`${h}.${b}`).digest();
  const given = Buffer.from(s, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const p = JSON.parse(Buffer.from(b, "base64url").toString("utf8"));
    if (typeof p.sub !== "string" || typeof p.exp !== "number" || p.exp * 1000 < now) return null;
    return p;
  } catch {
    return null;
  }
}
