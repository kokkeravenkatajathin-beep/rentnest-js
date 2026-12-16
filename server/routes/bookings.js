import { Router } from "express";
import { cancelBooking, createBooking, listBookings, userFromToken } from "../services/rentnestService.js";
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
    res.json({ bookings: await listBookings(user.id) });
  }),
);

router.post(
  "/",
  route(async (req, res) => {
    const user = await requireSession(req);
    const booking = await createBooking(user.id, req.body);
    res.status(201).json({ booking });
  }),
);

router.patch(
  "/:id",
  route(async (req, res) => {
    const user = await requireSession(req);
    if (req.body?.action !== "cancel") throw new AppError(400, "Unsupported action");
    const booking = await cancelBooking(user.id, req.params.id);
    res.json({ booking });
  }),
);

export default router;
