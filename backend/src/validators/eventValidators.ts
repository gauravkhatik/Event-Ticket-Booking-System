import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(10).max(5000),
  venue: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(100),
  eventDate: z.coerce.date(),
  ticketPrice: z.coerce.number().finite().min(0),
  totalSeats: z.coerce.number().int().min(1),
});

export const updateEventSchema = z
  .object({
    eventCode: z.string().trim().min(2).max(50).optional(),
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    venue: z.string().trim().min(2).max(200).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    eventDate: z.coerce.date().optional(),
    ticketPrice: z.coerce.number().finite().min(0).optional(),
    totalSeats: z.coerce.number().int().min(1).optional(),
  })
  .refine((input) => Object.keys(input).length > 0, "At least one field is required");

export const addSeatsSchema = z.object({
  seats: z.coerce.number().int().min(1),
});

export const searchEventsSchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().finite().min(0).optional(),
  maxPrice: z.coerce.number().finite().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  sort: z.enum(["eventDate", "ticketPrice", "name"]).default("eventDate"),
  order: z.enum(["asc", "desc"]).default("asc"),
});
