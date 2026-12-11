import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { BookingRepository } from "../src/repositories/bookingRepository.js";

const prisma = new PrismaClient();
const bookingRepository = new BookingRepository(prisma);

describe("booking concurrency", () => {
  let userId: string;
  let eventId: string;

  beforeAll(async () => {
    await prisma.$connect();
    await prisma.booking.deleteMany({
      where: { event: { eventCode: { startsWith: "CONCURRENT-" } } },
    });
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: "CONCURRENT-" } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: "concurrency-" } } });

    const user = await prisma.user.create({
      data: {
        name: "Concurrency User",
        email: `concurrency-${Date.now()}@example.com`,
        password: "not-used-in-test",
        role: "USER",
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: { event: { eventCode: { startsWith: "CONCURRENT-" } } },
    });
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: "CONCURRENT-" } } });
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it("allows only one booking for the final available seat", async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `CONCURRENT-${Date.now()}-BOOK`,
        name: "Concurrency Booking Test",
        description: "A database concurrency test event.",
        venue: "Test Venue",
        category: "Test",
        eventDate: new Date(Date.now() + 86400000),
        ticketPrice: 10,
        totalSeats: 1,
        availableSeats: 1,
      },
    });
    eventId = event.id;

    const attempts = await Promise.allSettled([
      bookingRepository.book(userId, eventId, 1),
      bookingRepository.book(userId, eventId, 1),
    ]);
    const fulfilled = attempts.filter((attempt) => attempt.status === "fulfilled");
    const rejected = attempts.filter((attempt) => attempt.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const finalEvent = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(finalEvent.availableSeats).toBe(0);
  });

  it("restores seats exactly once during simultaneous cancellations", async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `CONCURRENT-${Date.now()}-CANCEL`,
        name: "Concurrency Cancellation Test",
        description: "A database cancellation concurrency test.",
        venue: "Test Venue",
        category: "Test",
        eventDate: new Date(Date.now() + 86400000),
        ticketPrice: 10,
        totalSeats: 2,
        availableSeats: 1,
      },
    });
    eventId = event.id;
    const booking = await bookingRepository.book(userId, eventId, 1);

    const attempts = await Promise.allSettled([
      bookingRepository.cancel(booking.id),
      bookingRepository.cancel(booking.id),
    ]);
    const fulfilled = attempts.filter((attempt) => attempt.status === "fulfilled");
    const rejected = attempts.filter((attempt) => attempt.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const finalEvent = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(finalEvent.availableSeats).toBe(1);
  });
});
