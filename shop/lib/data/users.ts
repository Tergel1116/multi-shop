import "server-only";

import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { roleForEmail } from "@/lib/auth/admin";

export async function getUserByEmail(email: string) {
  if (!isDatabaseConfigured) {
    return null;
  }

  const db = getDb();
  const normalizedEmail = email.toLowerCase();
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, normalizedEmail))
    .limit(1);

  return user ?? null;
}

export async function createUserWithPassword(input: {
  name: string;
  email: string;
  password: string;
}) {
  const db = getDb();
  const email = input.email.toLowerCase();
  const passwordHash = await hash(input.password, 12);
  const [user] = await db
    .insert(schema.users)
    .values({
      id: nanoid(),
      name: input.name,
      email,
      passwordHash,
      role: roleForEmail(email),
    })
    .returning();

  return user;
}
