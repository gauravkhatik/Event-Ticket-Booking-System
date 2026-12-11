import { AppError } from "../utils/appError.js";
import type { EventSearchParams } from "../repositories/eventRepository.js";

interface EventRepositoryPort {
  findByCode(eventCode: string): Promise<unknown>;
  findById(id: string): Promise<Record<string, unknown> | null>;
  create(input: Record<string, unknown>): Promise<Record<string, unknown>>;
  update(id: string, input: Record<string, unknown>): Promise<Record<string, unknown>>;
  delete(id: string): Promise<unknown>;
  countBookings(id: string): Promise<number>;
  addSeats(id: string, seats: number): Promise<Record<string, unknown>>;
  findUpcoming(page: number, limit: number, sort: string, order: "asc" | "desc"): Promise<unknown>;
  search(params: EventSearchParams): Promise<unknown>;
}

export class EventService {
  constructor(private readonly events: EventRepositoryPort) {}

  async create(input: {
    eventCode: string;
    name: string;
    description: string;
    venue: string;
    category: string;
    eventDate: Date;
    ticketPrice: number;
    totalSeats: number;
  }) {
    if (await this.events.findByCode(input.eventCode)) {
      throw new AppError(409, "Event code already exists", "EVENT_CODE_EXISTS");
    }
    return this.events.create(input);
  }

  async update(id: string, input: Record<string, unknown>) {
    const event = await this.events.findById(id);
    if (!event) throw new AppError(404, "Event not found", "EVENT_NOT_FOUND");

    if (typeof input.eventCode === "string") {
      const duplicate = await this.events.findByCode(input.eventCode);
      if (duplicate && (duplicate as { id: string }).id !== id) {
        throw new AppError(409, "Event code already exists", "EVENT_CODE_EXISTS");
      }
    }
    return this.events.update(id, input);
  }

  async delete(id: string) {
    if (!(await this.events.findById(id))) {
      throw new AppError(404, "Event not found", "EVENT_NOT_FOUND");
    }
    if ((await this.events.countBookings(id)) > 0) {
      throw new AppError(
        409,
        "Event cannot be deleted while booking history exists",
        "EVENT_HAS_BOOKINGS",
      );
    }
    await this.events.delete(id);
  }

  async addSeats(id: string, seats: number) {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new AppError(400, "Seats must be a positive whole number", "INVALID_SEATS");
    }
    if (!(await this.events.findById(id))) {
      throw new AppError(404, "Event not found", "EVENT_NOT_FOUND");
    }
    return this.events.addSeats(id, seats);
  }

  list(page: number, limit: number, sort: string, order: "asc" | "desc") {
    return this.events.findUpcoming(page, limit, sort, order);
  }

  search(params: EventSearchParams) {
    return this.events.search(params);
  }

  async getById(id: string) {
    const event = await this.events.findById(id);
    if (!event) throw new AppError(404, "Event not found", "EVENT_NOT_FOUND");
    return event;
  }
}
