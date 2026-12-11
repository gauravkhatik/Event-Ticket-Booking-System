import { z } from "zod";

export const bookTicketsSchema = z.object({
  tickets: z.coerce.number().int().min(1),
});
