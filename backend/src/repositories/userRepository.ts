import { PrismaClient } from "@prisma/client";
import type { AuthUser } from "../types/auth.js";

export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(input: {
    name: string;
    email: string;
    password: string;
    role: "USER" | "ADMIN";
  }): Promise<AuthUser & { password: string }> {
    return this.prisma.user.create({
      data: input,
    });
  }

  async countAdmins() {
    return this.prisma.user.count({ where: { role: "ADMIN" } });
  }
}
