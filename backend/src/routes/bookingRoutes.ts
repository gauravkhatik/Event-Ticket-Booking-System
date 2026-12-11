import { Router } from "express";
import type { BookingController } from "../controllers/bookingController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import { bookTicketsSchema } from "../validators/bookingValidators.js";

export function createBookingRouter(controller: BookingController) {
  const router = Router();

  router.get("/bookings/me", authMiddleware, controller.history);
  router.post("/bookings/:id/cancel", authMiddleware, controller.cancel);
  router.post(
    "/events/:id/book",
    authMiddleware,
    validateBody(bookTicketsSchema),
    controller.book,
  );

  return router;
}
