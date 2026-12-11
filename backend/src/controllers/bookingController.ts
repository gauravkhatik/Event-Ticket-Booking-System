import type { NextFunction, Request, Response } from "express";
import type { BookingService } from "../services/bookingService.js";

export class BookingController {
  constructor(private readonly bookings: BookingService) {}

  book = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) throw new Error("Authenticated user missing");
      const result = await this.bookings.book(userId, String(req.params.id), req.body.tickets);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  history = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) throw new Error("Authenticated user missing");
      res.json(await this.bookings.history(userId));
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) throw new Error("Authenticated user missing");
      res.json(await this.bookings.cancel(String(req.params.id), userId));
    } catch (error) {
      next(error);
    }
  };
}
