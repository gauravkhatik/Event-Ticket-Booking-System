import type { NextFunction, Request, Response } from "express";
import type { AuthService } from "../services/authService.js";
import { AppError } from "../utils/appError.js";

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.auth.register(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.auth.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  bootstrapAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const configuredToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim();
      const suppliedToken = req.header("x-admin-bootstrap-token")?.trim();
      if (!configuredToken || !suppliedToken || suppliedToken !== configuredToken) {
        throw new AppError(403, "Invalid admin bootstrap token", "FORBIDDEN");
      }
      const result = await this.auth.bootstrapAdmin(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };
}
