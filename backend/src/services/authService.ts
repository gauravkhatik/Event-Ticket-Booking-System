import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { AuthPayload, AuthUser } from "../types/auth.js";
import { AppError } from "../utils/appError.js";

interface AuthRepository {
  findByEmail(email: string): Promise<(AuthUser & { password: string }) | null>;
  create(input: {
    name: string;
    email: string;
    password: string;
    role: "USER" | "ADMIN";
  }): Promise<AuthUser & { password: string }>;
  countAdmins?: () => Promise<number>;
}

export class AuthService {
  constructor(private readonly users: AuthRepository) {}

  private secret() {
    if (!process.env.JWT_SECRET) {
      throw new AppError(500, "JWT secret is not configured", "SERVER_CONFIG_ERROR");
    }
    return process.env.JWT_SECRET;
  }

  private signToken(user: Pick<AuthUser, "id" | "role">) {
    const payload: AuthPayload = { userId: user.id, role: user.role };
    const options: SignOptions = {
      expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"],
    };
    return jwt.sign(payload, this.secret(), options);
  }

  private publicUser(user: AuthUser & { password?: string }): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async register(input: { name: string; email: string; password: string }) {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, "Email is already registered", "EMAIL_EXISTS");
    }

    const password = await bcrypt.hash(input.password, 12);
    const user = await this.users.create({ ...input, password, role: "USER" });
    return { user: this.publicUser(user), token: this.signToken(user) };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.users.findByEmail(input.email);
    if (!user || !(await bcrypt.compare(input.password, user.password))) {
      throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    return { user: this.publicUser(user), token: this.signToken(user) };
  }

  async bootstrapAdmin(input: { name: string; email: string; password: string }) {
    if (!this.users.countAdmins) {
      throw new AppError(500, "Admin bootstrap is unavailable", "SERVER_CONFIG_ERROR");
    }
    if ((await this.users.countAdmins()) > 0) {
      throw new AppError(409, "An administrator already exists", "ADMIN_EXISTS");
    }
    if (await this.users.findByEmail(input.email)) {
      throw new AppError(409, "Email is already registered", "EMAIL_EXISTS");
    }

    const password = await bcrypt.hash(input.password, 12);
    const user = await this.users.create({ ...input, password, role: "ADMIN" });
    return { user: this.publicUser(user), token: this.signToken(user) };
  }
}
