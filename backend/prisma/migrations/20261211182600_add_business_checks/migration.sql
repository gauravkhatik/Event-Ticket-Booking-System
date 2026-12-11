ALTER TABLE "public"."events"
  ADD CONSTRAINT "events_total_seats_positive"
  CHECK ("totalSeats" >= 0),
  ADD CONSTRAINT "events_available_seats_valid"
  CHECK ("availableSeats" >= 0 AND "availableSeats" <= "totalSeats"),
  ADD CONSTRAINT "events_ticket_price_positive"
  CHECK ("ticketPrice" >= 0);

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_tickets_positive"
  CHECK ("tickets" >= 1),
  ADD CONSTRAINT "bookings_total_price_positive"
  CHECK ("totalPrice" >= 0);
