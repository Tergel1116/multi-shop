"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createUserWithPassword, getUserByEmail } from "@/lib/data/users";
import { isDatabaseConfigured } from "@/lib/db";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export type RegisterState = {
  error?: string;
};

export async function registerAction(
  _state: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  if (!isDatabaseConfigured) {
    return {
      error:
        "DATABASE_URL тохируулаагүй байна. Demo login: admin@example.com/admin123 эсвэл user@example.com/user123.",
    };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Мэдээллээ зөв бөглөнө үү." };
  }

  const existing = await getUserByEmail(parsed.data.email);

  if (existing) {
    return { error: "Энэ email бүртгэлтэй байна." };
  }

  await createUserWithPassword(parsed.data);
  redirect("/login?registered=1");
}
