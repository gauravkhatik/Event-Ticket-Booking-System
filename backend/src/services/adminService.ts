interface AdminRepositoryPort {
  stats(): Promise<{
    totalEvents: number;
    totalBookings: number;
    availableSeats: number;
    cancelledBookings: number;
  }>;
}

export class AdminService {
  constructor(private readonly admin: AdminRepositoryPort) {}

  stats() {
    return this.admin.stats();
  }
}
