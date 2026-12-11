export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: string | number;
  totalSeats: number;
  availableSeats: number;
}

export interface Booking {
  id: string;
  tickets: number;
  totalPrice: string | number;
  status: "CONFIRMED" | "CANCELLED";
  bookedAt: string;
  event: EventItem;
}
