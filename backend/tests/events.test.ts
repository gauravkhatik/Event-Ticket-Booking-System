import { describe, expect, it } from "vitest";
import { z } from "zod";
import { EventService } from "../src/services/eventService.js";
import { AppError } from "../src/utils/appError.js";
import {
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
  addSeatsSchema,
} from "../src/validators/eventValidators.js";

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

describe("event validators", () => {
  it("accepts valid event input", () => {
    const input = {
      eventCode: "EVT-001",
      name: "Design Conference",
      description: "A conference for product designers.",
      venue: "Convention Hall",
      category: "Conference",
      eventDate: futureDate.toISOString(),
      ticketPrice: 25.5,
      totalSeats: 100,
    };
    expect(createEventSchema.parse(input).totalSeats).toBe(100);
  });

  it("rejects decimal seats and invalid prices", () => {
    expect(() =>
      createEventSchema.parse({
        eventCode: "EVT-002",
        name: "Concert",
        description: "Live concert",
        venue: "Arena",
        category: "Music",
        eventDate: futureDate.toISOString(),
        ticketPrice: -1,
        totalSeats: 10.5,
      }),
    ).toThrow(z.ZodError);
  });

  it("supports search pagination and price filters", () => {
    const input = searchEventsSchema.parse({
      name: "music",
      category: "Music",
      minPrice: "10",
      maxPrice: "50",
      page: "2",
      limit: "10",
    });
    expect(input.minPrice).toBe(10);
    expect(input.page).toBe(2);
  });

  it("rejects invalid add-seats input", () => {
    expect(() => addSeatsSchema.parse({ seats: 2.5 })).toThrow(z.ZodError);
  });
});

describe("EventService", () => {
  it("creates an event and initializes available seats", async () => {
    const repository = {
      findByCode: async () => null,
      create: async (input: Record<string, unknown>) => ({
        id: "event-1",
        ...input,
        ticketPrice: input.ticketPrice,
        availableSeats: input.totalSeats,
      }),
      findUpcoming: async () => ({ items: [], total: 0 }),
      search: async () => ({ items: [], total: 0 }),
      findById: async () => null,
      update: async (_id: string, input: Record<string, unknown>) => input,
      delete: async () => undefined,
      countBookings: async () => 0,
      addSeats: async () => undefined,
    };
    const service = new EventService(repository as never);
    const event = await service.create({
      eventCode: "EVT-001",
      name: "Design Conference",
      description: "A conference for product designers.",
      venue: "Convention Hall",
      category: "Conference",
      eventDate: futureDate,
      ticketPrice: 25.5,
      totalSeats: 100,
    });

    expect(event.availableSeats).toBe(100);
  });

  it("rejects duplicate event codes", async () => {
    const repository = {
      findByCode: async () => ({ id: "existing", eventCode: "EVT-001" }),
      create: async () => null,
    };
    const service = new EventService(repository as never);

    await expect(
      service.create({
        eventCode: "EVT-001",
        name: "Design Conference",
        description: "A conference for product designers.",
        venue: "Convention Hall",
        category: "Conference",
        eventDate: futureDate,
        ticketPrice: 25.5,
        totalSeats: 100,
      }),
    ).rejects.toMatchObject<AppError>({ statusCode: 409 });
  });

  it("rejects updates that reuse another event code", async () => {
    const repository = {
      findByCode: async () => ({ id: "other-event", eventCode: "EVT-002" }),
      findById: async () => ({ id: "event-1", eventCode: "EVT-001" }),
      update: async () => null,
    };
    const service = new EventService(repository as never);

    await expect(
      service.update("event-1", { eventCode: "EVT-002", name: "Renamed" }),
    ).rejects.toMatchObject<AppError>({ statusCode: 409 });
  });

  it("rejects deletion of an event with booking history", async () => {
    const repository = {
      countBookings: async () => 3,
      findById: async () => ({ id: "event-1" }),
    };
    const service = new EventService(repository as never);

    await expect(service.delete("event-1")).rejects.toMatchObject<AppError>({
      statusCode: 409,
    });
  });

  it("adds positive whole seats to both totals", async () => {
    const repository = {
      findById: async () => ({
        id: "event-1",
        totalSeats: 100,
        availableSeats: 40,
      }),
      addSeats: async (_id: string, seats: number) => ({
        id: "event-1",
        totalSeats: 100 + seats,
        availableSeats: 40 + seats,
      }),
    };
    const service = new EventService(repository as never);

    const event = await service.addSeats("event-1", 50);
    expect(event.totalSeats).toBe(150);
    expect(event.availableSeats).toBe(90);
  });

  it("rejects invalid decimal seat additions", () => {
    expect(() => addSeatsSchema.parse({ seats: 1.5 })).toThrow(z.ZodError);
  });

  it("validates update input", () => {
    expect(() => updateEventSchema.parse({ ticketPrice: -1 })).toThrow(z.ZodError);
  });
});
