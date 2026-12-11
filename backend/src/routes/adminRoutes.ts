import { Router } from "express";
import type { AdminService } from "../services/adminService.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

export function createAdminRouter(admin: AdminService) {
  const router = Router();
  router.get(
    "/stats",
    authMiddleware,
    requireRole("ADMIN"),
    async (_req, res, next) => {
      try {
        res.json(await admin.stats());
      } catch (error) {
        next(error);
      }
    },
  );
  return router;
}
