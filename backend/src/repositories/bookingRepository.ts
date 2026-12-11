import { Prisma, type PrismaClient } from "@prisma/client";
import { AppError } from "../utils/appError.js";

export class BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async book(userId: string, eventId: string, tickets: number) {
    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new AppError(404, "Event not found", "EVENT_NOT_FOUND");
      }
      if (event.eventDate <= new Date()) {
        throw new AppError(409, "Event has started or ended", "EVENT_STARTED");
      }
      if (event.availableSeats < tickets) {
        throw new AppError(409, "Not enough tickets available", "NOT_ENOUGH_SEATS");
      }

      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          availableSeats: { gte: tickets },
          eventDate: { gt: new Date() },
        },
        data: { availableSeats: { decrement: tickets } },
      });
      if (updated.count !== 1) {
        throw new AppError(409, "Ticket availability changed", "AVAILABILITY_CONFLICT");
      }

      const unitPrice = new Prisma.Decimal(event.ticketPrice);
      const totalPrice = unitPrice.mul(tickets);
      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: "CONFIRMED",
        },
        include: { event: true },
      });
    });
  }

  findForUser(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" },
    });
  }

  findById(id: string) {
    return this.prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
  }

  async cancel(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { event: true },
      });
      if (!booking) {
        throw new AppError(404, "Booking not found", "BOOKING_NOT_FOUND");
      }
      if (booking.status !== "CONFIRMED") {
        throw new AppError(409, "Booking is already cancelled", "ALREADY_CANCELLED");
      }
      if (booking.event.eventDate <= new Date()) {
        throw new AppError(409, "Event has started or ended", "EVENT_STARTED");
      }

      const cancelled = await tx.booking.updateMany({
        where: { id, status: "CONFIRMED" },
        data: { status: "CANCELLED" },
      });
      if (cancelled.count !== 1) {
        throw new AppError(409, "Booking cancellation changed", "CANCELLATION_CONFLICT");
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { availableSeats: { increment: booking.tickets } },
      });

      return tx.booking.findUnique({
        where: { id },
        include: { event: true },
      });
    });
  }
}
