import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { AuthController } from "../controllers/authController.js";
import { validateBody } from "../middleware/validate.js";
import {
  bootstrapAdminSchema,
  loginSchema,
  registerSchema,
} from "../validators/authValidators.js";

export function createAuthRouter(controller: AuthController) {
  const router = Router();
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });

  router.post("/register", authLimiter, validateBody(registerSchema), controller.register);
  router.post("/login", authLimiter, validateBody(loginSchema), controller.login);
  router.post(
    "/bootstrap-admin",
    authLimiter,
    validateBody(bootstrapAdminSchema),
    controller.bootstrapAdmin,
  );

  return router;
}
