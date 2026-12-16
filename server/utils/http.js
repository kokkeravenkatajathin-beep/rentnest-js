import { COOKIE_NAME, SESSION_SECONDS } from "./auth.js";

/** An application error carrying an HTTP status and optional field validation map. */
export class AppError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!origin || !host) return true;

  let originUrl;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  if (originUrl.host === host) return true;

  // Allow local loopback dev/proxy requests (e.g. Vite on 5173 -> Express on 5000, or localhost <-> 127.0.0.1).
  const reqHostname = host.split(":")[0];
  if (LOOPBACK_HOSTS.has(originUrl.hostname) && LOOPBACK_HOSTS.has(reqHostname)) {
    return true;
  }

  return false;
}

export function setSessionCookie(res, token, req) {
  const isHttps = Boolean(req?.secure || req?.headers?.["x-forwarded-proto"] === "https");
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_SECONDS * 1000,
  });
}

export function clearSessionCookie(res) {
  res.cookie(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Wraps an Express async handler with Origin checks on mutating methods and
 * consistent JSON error responses.
 */
export function route(handler) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      if (req.method !== "GET" && req.method !== "HEAD" && !isAllowedOrigin(req)) {
        throw new AppError(403, "Cross-site request blocked");
      }
      await handler(req, res);
    } catch (e) {
      if (e instanceof AppError) {
        return res.status(e.status).json({ error: e.message, fields: e.fields });
      }
      console.error(e);
      return res.status(500).json({ error: "Something went wrong on our side" });
    }
  };
}
