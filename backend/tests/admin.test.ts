import { describe, expect, it } from "vitest";
import { AdminService } from "../src/services/adminService.js";

describe("AdminService", () => {
  it("returns aggregate dashboard statistics", async () => {
    const repository = {
      stats: async () => ({
        totalEvents: 3,
        totalBookings: 12,
        availableSeats: 180,
        cancelledBookings: 2,
      }),
    };
    const service = new AdminService(repository as never);

    await expect(service.stats()).resolves.toEqual({
      totalEvents: 3,
      totalBookings: 12,
      availableSeats: 180,
      cancelledBookings: 2,
    });
  });
});
