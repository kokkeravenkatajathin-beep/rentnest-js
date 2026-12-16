import { Router } from "express";
import { getWishlist, toggleWishlist, userFromToken } from "../services/rentnestService.js";
import { COOKIE_NAME } from "../utils/auth.js";
import { AppError, route } from "../utils/http.js";

const router = Router();

async function requireSession(req) {
  const session = await userFromToken(req.cookies?.[COOKIE_NAME]);
  if (!session) throw new AppError(401, "Please sign in to continue");
  return session.user;
}

router.get(
  "/",
  route(async (req, res) => {
    const user = await requireSession(req);
    res.json({ wishlist: await getWishlist(user.id) });
  }),
);

router.post(
  "/",
  route(async (req, res) => {
    const user = await requireSession(req);
    const result = await toggleWishlist(user.id, req.body);
    res.json(result);
  }),
);

export default router;
