import { z } from "zod";

export const registerSchema = z.object({
  email: z.email("Invalid email"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const loginSchema = z.object({
  email: z.email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PublicUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};
