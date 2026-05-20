import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import {
  listNotifications,
  markNotificationRead,
} from "@/lib/data/notifications";

const markSchema = z.object({
  id: z.string().min(1),
});

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  const notifications = await listNotifications({
    userId: user.id,
    role: user.role,
  });

  return NextResponse.json({ notifications });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = markSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification id" }, { status: 400 });
  }

  await markNotificationRead(parsed.data.id, user.id);
  return NextResponse.json({ ok: true });
}
