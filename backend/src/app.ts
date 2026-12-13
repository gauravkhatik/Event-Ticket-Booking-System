import express from "express";
import cors from "cors";
import * as helmetModule from "helmet";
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
import swaggerUi from "swagger-ui-express";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmetModule.default());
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

  app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup({
      openapi: "3.0.3",
      info: {
        title: "Event Ticket Booking API",
        version: "1.0.0",
        description: "Authentication, event discovery, booking, cancellation, and administration API.",
      },
      servers: [{ url: "http://localhost:4000" }],
      components: {
        securitySchemes: {
          bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        },
      },
      security: [{ bearerAuth: [] }],
      paths: {
        "/api/auth/register": { post: { tags: ["Authentication"], security: [], summary: "Register a user", responses: { "201": { description: "Registered user and token" } } } },
        "/api/auth/login": { post: { tags: ["Authentication"], security: [], summary: "Log in", responses: { "200": { description: "Authenticated user and token" } } } },
        "/api/auth/bootstrap-admin": { post: { tags: ["Authentication"], security: [], summary: "Bootstrap the first administrator", responses: { "201": { description: "Created administrator" }, "403": { description: "Invalid bootstrap token" } } } },
        "/api/events": { get: { tags: ["Events"], security: [], summary: "List upcoming events", responses: { "200": { description: "Paginated events" } } }, post: { tags: ["Events"], summary: "Create an event", responses: { "201": { description: "Created event" } } } },
        "/api/events/search": { get: { tags: ["Events"], security: [], summary: "Search and filter events", responses: { "200": { description: "Filtered events" } } } },
        "/api/events/{id}": { get: { tags: ["Events"], security: [], summary: "Get event details", responses: { "200": { description: "Event" } } }, put: { tags: ["Events"], summary: "Update an event", responses: { "200": { description: "Updated event" } } }, delete: { tags: ["Events"], summary: "Delete an event", responses: { "204": { description: "Deleted" }, "409": { description: "Event has booking history" } } } },
        "/api/events/{id}/add-seats": { post: { tags: ["Events"], summary: "Add seats", responses: { "200": { description: "Updated event" } } } },
        "/api/events/{id}/book": { post: { tags: ["Bookings"], summary: "Book tickets", responses: { "201": { description: "Created booking" }, "409": { description: "Availability conflict or started event" } } } },
        "/api/bookings/me": { get: { tags: ["Bookings"], summary: "Get booking history", responses: { "200": { description: "User bookings" } } } },
        "/api/bookings/{id}/cancel": { post: { tags: ["Bookings"], summary: "Cancel a booking", responses: { "200": { description: "Cancelled booking" }, "403": { description: "Not the owner" }, "409": { description: "Already cancelled or event started" } } } },
        "/api/admin/stats": { get: { tags: ["Administration"], summary: "Get dashboard statistics", responses: { "200": { description: "Aggregate statistics" } } } },
      },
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
