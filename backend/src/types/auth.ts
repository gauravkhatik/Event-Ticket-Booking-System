export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthPayload {
  userId: string;
  role: "USER" | "ADMIN";
}
