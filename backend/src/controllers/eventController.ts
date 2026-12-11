import type { NextFunction, Request, Response } from "express";
import type { EventService } from "../services/eventService.js";
import { searchEventsSchema } from "../validators/eventValidators.js";

export class EventController {
  constructor(private readonly events: EventService) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 12);
      const sort = String(req.query.sort || "eventDate");
      const order = req.query.order === "desc" ? "desc" : "asc";
      res.json(await this.events.list(page, limit, sort, order));
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.search(searchEventsSchema.parse(req.query)));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.getById(String(req.params.id)));
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.events.create(req.body));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.update(String(req.params.id), req.body));
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.events.delete(String(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.addSeats(String(req.params.id), req.body.seats));
    } catch (error) {
      next(error);
    }
  };
}
