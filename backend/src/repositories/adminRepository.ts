import type { PrismaClient } from "@prisma/client";

export class AdminRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async stats() {
    const [totalEvents, totalBookings, cancelledBookings, seatAggregate] = await Promise.all([
      this.prisma.event.count(),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: "CANCELLED" } }),
      this.prisma.event.aggregate({ _sum: { availableSeats: true } }),
    ]);
    return {
      totalEvents,
      totalBookings,
      availableSeats: seatAggregate._sum.availableSeats || 0,
      cancelledBookings,
    };
  }
}
