import { Prisma, type PrismaClient } from "@prisma/client";

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: string;
  fromDate?: Date;
  toDate?: Date;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
  sort: "eventDate" | "ticketPrice" | "name";
  order: "asc" | "desc";
}

export class EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByCode(eventCode: string) {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  findById(id: string) {
    return this.prisma.event.findUnique({ where: { id } });
  }

  create(input: {
    eventCode: string;
    name: string;
    description: string;
    venue: string;
    category: string;
    eventDate: Date;
    ticketPrice: number;
    totalSeats: number;
  }) {
    return this.prisma.event.create({
      data: {
        ...input,
        ticketPrice: new Prisma.Decimal(input.ticketPrice),
        availableSeats: input.totalSeats,
      },
    });
  }

  update(id: string, input: Record<string, unknown>) {
    const data = { ...input };
    if (typeof data.ticketPrice === "number") {
      data.ticketPrice = new Prisma.Decimal(data.ticketPrice);
    }
    return this.prisma.event.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.event.delete({ where: { id } });
  }

  countBookings(id: string) {
    return this.prisma.booking.count({ where: { eventId: id } });
  }

  addSeats(id: string, seats: number) {
    return this.prisma.event.update({
      where: { id },
      data: {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats },
      },
    });
  }

  findUpcoming(page: number, limit: number, sort: string, order: "asc" | "desc") {
    const skip = (page - 1) * limit;
    const direction: Prisma.SortOrder = order === "desc" ? "desc" : "asc";
    return this.prisma.event
      .findMany({
        where: { eventDate: { gt: new Date() } },
        skip,
        take: limit,
        orderBy: sort === "ticketPrice" ? { ticketPrice: direction } : { eventDate: direction },
      })
      .then(async (items) => ({
        items,
        total: await this.prisma.event.count({ where: { eventDate: { gt: new Date() } } }),
      }));
  }

  search(params: EventSearchParams) {
    const skip = (params.page - 1) * params.limit;
    const direction: Prisma.SortOrder = params.order === "desc" ? "desc" : "asc";
    const where: Prisma.EventWhereInput = {
      eventDate: { gt: new Date() },
    };
    if (params.name) where.name = { contains: params.name, mode: "insensitive" };
    if (params.venue) where.venue = { contains: params.venue, mode: "insensitive" };
    if (params.category) where.category = { equals: params.category, mode: "insensitive" };
    if (params.fromDate || params.toDate) {
      where.eventDate = {
        gt: new Date(),
        gte: params.fromDate,
        lte: params.toDate,
      };
    }
    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.ticketPrice = {
        gte: params.minPrice,
        lte: params.maxPrice,
      };
    }

    const orderBy: Prisma.EventOrderByWithRelationInput =
      params.sort === "ticketPrice"
        ? { ticketPrice: direction }
        : params.sort === "name"
          ? { name: direction }
          : { eventDate: direction };

    return this.prisma.event
      .findMany({ where, skip, take: params.limit, orderBy })
      .then(async (items) => ({
        items,
        total: await this.prisma.event.count({ where }),
      }));
  }
}
