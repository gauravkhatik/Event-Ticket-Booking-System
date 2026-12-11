import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { prisma } from "./config/prisma.js";
import { UserRepository } from "./repositories/userRepository.js";
import { AuthService } from "./services/authService.js";
import { AuthController } from "./controllers/authController.js";
import { createAuthRouter } from "./routes/authRoutes.js";
import { EventRepository } from "./repositories/eventRepository.js";
import { EventService } from "./services/eventService.js";
import { EventController } from "./controllers/eventController.js";
import { createEventRouter } from "./routes/eventRoutes.js";
import { BookingRepository } from "./repositories/bookingRepository.js";
import { BookingService } from "./services/bookingService.js";
import { BookingController } from "./controllers/bookingController.js";
import { createBookingRouter } from "./routes/bookingRoutes.js";
import { AdminRepository } from "./repositories/adminRepository.js";
import { AdminService } from "./services/adminService.js";
import { createAdminRouter } from "./routes/adminRoutes.js";
import { errorMiddleware } from "./middleware/errorMiddleware.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    }),
  );

  const users = new UserRepository(prisma);
  const auth = new AuthService(users);
  const authController = new AuthController(auth);

  app.use("/api/auth", createAuthRouter(authController));
  const events = new EventService(new EventRepository(prisma));
  app.use("/api/events", createEventRouter(new EventController(events)));
  const bookings = new BookingService(new BookingRepository(prisma));
  app.use("/api", createBookingRouter(new BookingController(bookings)));
  app.use("/api/admin", createAdminRouter(new AdminService(new AdminRepository(prisma))));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: "NOT_FOUND", message: "Route not found" },
    });
  });
  app.use(errorMiddleware);

  return app;
}
