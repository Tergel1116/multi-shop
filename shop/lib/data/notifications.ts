import "server-only";

import { and, desc, eq, isNull, or } from "drizzle-orm";
import { nanoid } from "nanoid";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import type { NotificationDTO, UserRole } from "@/lib/types";
import { triggerRealtime } from "@/lib/services/realtime";

function toNotificationDTO(
  notification: typeof schema.notifications.$inferSelect,
): NotificationDTO {
  return {
    id: notification.id,
    type: notification.type,
    titleMn: notification.titleMn,
    titleEn: notification.titleEn,
    bodyMn: notification.bodyMn,
    bodyEn: notification.bodyEn,
    href: notification.href,
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  };
}

export async function createNotification(input: {
  recipientId?: string | null;
  recipientRole?: UserRole;
  type: "order" | "payment" | "chat" | "system";
  titleMn: string;
  titleEn: string;
  bodyMn: string;
  bodyEn: string;
  href?: string;
}) {
  if (!isDatabaseConfigured) {
    return null;
  }

  const db = getDb();
  const [notification] = await db
    .insert(schema.notifications)
    .values({
      id: nanoid(),
      recipientId: input.recipientId,
      recipientRole: input.recipientRole,
      type: input.type,
      titleMn: input.titleMn,
      titleEn: input.titleEn,
      bodyMn: input.bodyMn,
      bodyEn: input.bodyEn,
      href: input.href,
    })
    .returning();

  const payload = toNotificationDTO(notification);
  const channel = input.recipientRole
    ? `private-role-${input.recipientRole}`
    : `private-user-${input.recipientId}`;

  await triggerRealtime(channel, "notification:new", { notification: payload });

  return payload;
}

export async function listNotifications(input: {
  userId: string;
  role: UserRole;
}) {
  if (!isDatabaseConfigured) {
    return [];
  }

  const db = getDb();
  const notifications = await db
    .select()
    .from(schema.notifications)
    .where(
      or(
        eq(schema.notifications.recipientId, input.userId),
        and(
          eq(schema.notifications.recipientRole, input.role),
          isNull(schema.notifications.recipientId),
        ),
      ),
    )
    .orderBy(desc(schema.notifications.createdAt))
    .limit(40);

  return notifications.map(toNotificationDTO);
}

export async function markNotificationRead(id: string, userId: string) {
  if (!isDatabaseConfigured) {
    return;
  }

  const db = getDb();
  await db
    .update(schema.notifications)
    .set({ readAt: new Date() })
    .where(
      and(eq(schema.notifications.id, id), eq(schema.notifications.recipientId, userId)),
    );
}
