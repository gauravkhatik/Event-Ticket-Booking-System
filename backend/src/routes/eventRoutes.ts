import { Router } from "express";
import type { EventController } from "../controllers/eventController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from "../validators/eventValidators.js";

export function createEventRouter(controller: EventController) {
  const router = Router();

  router.get("/", controller.list);
  router.get("/search", validateSearch, controller.search);
  router.get("/:id", controller.getById);
  router.post(
    "/",
    authMiddleware,
    requireRole("ADMIN"),
    validateBody(createEventSchema),
    controller.create,
  );
  router.put(
    "/:id",
    authMiddleware,
    requireRole("ADMIN"),
    validateBody(updateEventSchema),
    controller.update,
  );
  router.delete("/:id", authMiddleware, requireRole("ADMIN"), controller.delete);
  router.post(
    "/:id/add-seats",
    authMiddleware,
    requireRole("ADMIN"),
    validateBody(addSeatsSchema),
    controller.addSeats,
  );

  return router;
}

function validateSearch(req: import("express").Request, _res: import("express").Response, next: import("express").NextFunction) {
  try {
    searchEventsSchema.parse(req.query);
    next();
  } catch (error) {
    next(error);
  }
}
