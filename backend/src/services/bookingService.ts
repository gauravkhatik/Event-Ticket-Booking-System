import { AppError } from "../utils/appError.js";

interface BookingRepositoryPort {
  book(userId: string, eventId: string, tickets: number): Promise<unknown>;
  findForUser(userId: string): Promise<unknown[]>;
  findById(id: string): Promise<Record<string, unknown> | null>;
  cancel(id: string): Promise<Record<string, unknown> | null>;
}

export class BookingService {
  constructor(private readonly bookings: BookingRepositoryPort) {}

  async book(userId: string, eventId: string, tickets: number) {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError(400, "Tickets must be a positive whole number", "INVALID_TICKET_COUNT");
    }
    return this.bookings.book(userId, eventId, tickets);
  }

  history(userId: string) {
    return this.bookings.findForUser(userId);
  }

  async cancel(id: string, userId: string) {
    const booking = await this.bookings.findById(id);
    if (!booking) {
      throw new AppError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }
    if (booking.userId !== userId) {
      throw new AppError(403, "You can only cancel your own booking", "FORBIDDEN");
    }
    if (booking.status !== "CONFIRMED") {
      throw new AppError(409, "Booking is already cancelled", "ALREADY_CANCELLED");
    }

    const event = booking.event as { eventDate: Date };
    if (event.eventDate <= new Date()) {
      throw new AppError(409, "Event has started or ended", "EVENT_STARTED");
    }

    const cancelled = await this.bookings.cancel(id);
    if (!cancelled) {
      throw new AppError(409, "Booking cancellation changed", "CANCELLATION_CONFLICT");
    }
    return cancelled;
  }
}
