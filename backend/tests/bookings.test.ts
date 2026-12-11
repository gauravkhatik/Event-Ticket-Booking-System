import { describe, expect, it } from "vitest";
import { z } from "zod";
import { BookingService } from "../src/services/bookingService.js";
import { AppError } from "../src/utils/appError.js";
import { bookTicketsSchema } from "../src/validators/bookingValidators.js";

describe("booking validation", () => {
  it("accepts a positive whole ticket count", () => {
    expect(bookTicketsSchema.parse({ tickets: 3 }).tickets).toBe(3);
  });

  it("rejects zero, negative, and decimal ticket counts", () => {
    expect(() => bookTicketsSchema.parse({ tickets: 0 })).toThrow(z.ZodError);
    expect(() => bookTicketsSchema.parse({ tickets: -2 })).toThrow(z.ZodError);
    expect(() => bookTicketsSchema.parse({ tickets: 1.5 })).toThrow(z.ZodError);
  });
});

describe("BookingService", () => {
  it("books multiple tickets and stores the calculated total", async () => {
    const repository = {
      book: async (_userId: string, _eventId: string, tickets: number) => ({
        id: "booking-1",
        tickets,
        totalPrice: "85.00",
        status: "CONFIRMED",
      }),
      findForUser: async () => [],
      findById: async () => null,
      cancel: async () => null,
    };
    const service = new BookingService(repository as never);
    const booking = await service.book("user-1", "event-1", 2);

    expect(booking.tickets).toBe(2);
    expect(booking.totalPrice).toBe("85.00");
  });

  it("rejects more tickets than available", async () => {
    const repository = {
      book: async () => {
        throw new AppError(409, "Not enough tickets available", "NOT_ENOUGH_SEATS");
      },
    };
    const service = new BookingService(repository as never);

    await expect(service.book("user-1", "event-1", 20)).rejects.toMatchObject<AppError>({
      statusCode: 409,
    });
  });

  it("rejects booking a past or started event", async () => {
    const repository = {
      book: async () => {
        throw new AppError(409, "Event has started or ended", "EVENT_STARTED");
      },
    };
    const service = new BookingService(repository as never);

    await expect(service.book("user-1", "event-1", 1)).rejects.toMatchObject<AppError>({
      statusCode: 409,
    });
  });

  it("allows only the booking owner to cancel", async () => {
    const repository = {
      findById: async () => ({
        id: "booking-1",
        userId: "owner-1",
        status: "CONFIRMED",
        event: { eventDate: new Date(Date.now() + 86400000) },
      }),
      cancel: async () => ({ id: "booking-1", status: "CANCELLED" }),
    };
    const service = new BookingService(repository as never);

    await expect(service.cancel("booking-1", "other-user")).rejects.toMatchObject<AppError>({
      statusCode: 403,
    });
  });

  it("cancels successfully before event commencement", async () => {
    const repository = {
      findById: async () => ({
        id: "booking-1",
        userId: "owner-1",
        status: "CONFIRMED",
        event: { eventDate: new Date(Date.now() + 86400000) },
      }),
      cancel: async () => ({ id: "booking-1", status: "CANCELLED" }),
    };
    const service = new BookingService(repository as never);
    const result = await service.cancel("booking-1", "owner-1");

    expect(result.status).toBe("CANCELLED");
  });

  it("rejects cancellation after event starts", async () => {
    const repository = {
      findById: async () => ({
        id: "booking-1",
        userId: "owner-1",
        status: "CONFIRMED",
        event: { eventDate: new Date(Date.now() - 1000) },
      }),
      cancel: async () => null,
    };
    const service = new BookingService(repository as never);

    await expect(service.cancel("booking-1", "owner-1")).rejects.toMatchObject<AppError>({
      statusCode: 409,
    });
  });

  it("rejects repeated cancellation", async () => {
    const repository = {
      findById: async () => ({
        id: "booking-1",
        userId: "owner-1",
        status: "CANCELLED",
        event: { eventDate: new Date(Date.now() + 86400000) },
      }),
      cancel: async () => null,
    };
    const service = new BookingService(repository as never);

    await expect(service.cancel("booking-1", "owner-1")).rejects.toMatchObject<AppError>({
      statusCode: 409,
    });
  });

  it("returns booking history for the authenticated user", async () => {
    const repository = {
      findForUser: async (userId: string) => [
        { id: "booking-1", userId, status: "CONFIRMED", event: { name: "Concert" } },
      ],
    };
    const service = new BookingService(repository as never);

    const history = await service.history("user-1");
    expect(history).toHaveLength(1);
  });
});
