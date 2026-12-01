import bcrypt from "bcryptjs";
import { prisma } from "../../db.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";

export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return null;
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.user.create({
    data: { email, name: input.name, passwordHash },
    select: { id: true, email: true, name: true, createdAt: true },
  });
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return { id: user.id, email: user.email, name: user.name };
}

export function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, createdAt: true },
  });
}
