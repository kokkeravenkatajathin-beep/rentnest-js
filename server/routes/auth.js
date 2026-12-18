import { Router } from "express";
import { loginUser, registerUser, userFromToken } from "../services/rentnestService.js";
import { COOKIE_NAME } from "../utils/auth.js";
import { clearSessionCookie, route, setSessionCookie } from "../utils/http.js";

const router = Router();

router.get(
  "/me",
  route(async (req, res) => {
    const session = await userFromToken(req.cookies?.[COOKIE_NAME]);
    if (!session) {
      return res.json({ user: null, wishlist: [] });
    }
    return res.json(session);
  }),
);

router.post(
  "/register",
  route(async (req, res) => {
    const { user, token } = await registerUser(req.body);
    setSessionCookie(res, token, req);
    res.status(201).json({ user, wishlist: [] });
  }),
);

router.post(
  "/login",
  route(async (req, res) => {
    const { user, wishlist, token } = await loginUser(req.body);
    setSessionCookie(res, token, req);
    res.json({ user, wishlist });
  }),
);

router.post(
  "/logout",
  route(async (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  }),
);

export default router;
