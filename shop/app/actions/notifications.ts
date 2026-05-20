"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { markNotificationRead } from "@/lib/data/notifications";

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    return;
  }

  await markNotificationRead(id, user.id);
  revalidatePath("/");
}
