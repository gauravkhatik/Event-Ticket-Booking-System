import { describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import express from "express";
import { z } from "zod";
import { registerSchema, loginSchema } from "../src/validators/authValidators.js";
import { AuthService } from "../src/services/authService.js";
import { AppError } from "../src/utils/appError.js";
import { authMiddleware } from "../src/middleware/authMiddleware.js";
import { errorMiddleware } from "../src/middleware/errorMiddleware.js";
import { requireRole } from "../src/middleware/roleMiddleware.js";
import { AuthController } from "../src/controllers/authController.js";

process.env.JWT_SECRET = "test-secret";

describe("authentication validators", () => {
  it("rejects invalid and incomplete registration input", () => {
    expect(() =>
      registerSchema.parse({ name: "", email: "not-an-email", password: "short" }),
    ).toThrow(z.ZodError);
  });

  it("requires email and password for login", () => {
    expect(() => loginSchema.parse({ email: "user@example.com" })).toThrow(z.ZodError);
  });
});

describe("AuthService", () => {
  it("registers a user and never returns the password hash", async () => {
    const repository = {
      findByEmail: async () => null,
      create: async (input: { name: string; email: string; password: string }) => ({
        id: "user-1",
        name: input.name,
        email: input.email,
        password: input.password,
        role: "USER" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    };
    const service = new AuthService(repository);
    const result = await service.register({
      name: "Test User",
      email: "test@example.com",
      password: "StrongPassword123!",
    });

    expect(result.user).not.toHaveProperty("password");
    expect(result.token).toBeTypeOf("string");
  });

  it("rejects duplicate email registration", async () => {
    const repository = {
      findByEmail: async () => ({ id: "existing", email: "test@example.com" }),
      create: async () => null,
    };
    const service = new AuthService(repository as never);

    await expect(
      service.register({
        name: "Test User",
        email: "test@example.com",
        password: "StrongPassword123!",
      }),
    ).rejects.toMatchObject<AppError>({ statusCode: 409 });
  });

  it("logs in a registered user with the correct password", async () => {
    const bcrypt = await import("bcrypt");
    const password = await bcrypt.hash("StrongPassword123!", 10);
    const repository = {
      findByEmail: async () => ({
        id: "user-1",
        name: "Test User",
        email: "test@example.com",
        password,
        role: "USER" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      create: async () => null,
    };
    const service = new AuthService(repository as never);

    const result = await service.login({
      email: "test@example.com",
      password: "StrongPassword123!",
    });

    expect(result.user.email).toBe("test@example.com");
    expect(result.token).toBeTypeOf("string");
  });

  it("rejects an incorrect password", async () => {
    const bcrypt = await import("bcrypt");
    const password = await bcrypt.hash("StrongPassword123!", 10);
    const repository = {
      findByEmail: async () => ({
        id: "user-1",
        name: "Test User",
        email: "test@example.com",
        password,
        role: "USER" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      create: async () => null,
    };
    const service = new AuthService(repository as never);

    await expect(
      service.login({ email: "test@example.com", password: "WrongPassword!" }),
    ).rejects.toMatchObject<AppError>({ statusCode: 401 });
  });
});

describe("JWT middleware", () => {
  const protectedApp = () => {
    const app = express();
    app.get("/protected-test", authMiddleware, (req, res) => {
      res.json({ userId: req.user?.userId });
    });
    app.use(errorMiddleware);
    return app;
  };

  it("rejects missing authorization", async () => {
    const app = protectedApp();

    const response = await request(app).get("/protected-test");
    expect(response.status).toBe(401);
  });

  it("rejects invalid JWT", async () => {
    const app = protectedApp();

    const response = await request(app)
      .get("/protected-test")
      .set("Authorization", "Bearer invalid-token");
    expect(response.status).toBe(401);
  });

  it("rejects expired JWT", async () => {
    process.env.JWT_SECRET = "test-secret";
    const expired = jwt.sign({ userId: "user-1", role: "USER" }, "test-secret", {
      expiresIn: -1,
    });
    const app = protectedApp();

    const response = await request(app)
      .get("/protected-test")
      .set("Authorization", `Bearer ${expired}`);
    expect(response.status).toBe(401);
  });
});

describe("admin bootstrap", () => {
  it("fails closed when the bootstrap token is missing", async () => {
    delete process.env.ADMIN_BOOTSTRAP_TOKEN;
    const controller = new AuthController({
      bootstrapAdmin: async () => {
        throw new Error("bootstrap should not be called");
      },
    } as never);
    let received: unknown;
    const req = {
      header: () => undefined,
      body: {},
    };
    const res = {
      status: () => res,
      json: () => res,
    };

    await controller.bootstrapAdmin(req as never, res as never, (error) => {
      received = error;
    });

    expect(received).toMatchObject<AppError>({ statusCode: 403 });
  });
});

describe("role authorization", () => {
  it("rejects a normal user for an admin-only route", async () => {
    const app = express();
    app.get(
      "/admin-test",
      (req, _res, next) => {
        req.user = { userId: "user-1", role: "USER" };
        next();
      },
      requireRole("ADMIN"),
      (_req, res) => res.json({ ok: true }),
    );
    app.use(errorMiddleware);

    const response = await request(app).get("/admin-test");
    expect(response.status).toBe(403);
  });

  it("allows an admin for an admin-only route", async () => {
    const app = express();
    app.get(
      "/admin-test",
      (req, _res, next) => {
        req.user = { userId: "admin-1", role: "ADMIN" };
        next();
      },
      requireRole("ADMIN"),
      (_req, res) => res.json({ ok: true }),
    );
    app.use(errorMiddleware);

    const response = await request(app).get("/admin-test");
    expect(response.status).toBe(200);
  });
});
