"use client";

import { Bell } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getPusherClient } from "@/lib/pusher-client";
import type { NotificationDTO } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLocale } from "./locale-provider";

export function NotificationBell({ userId, role }: { userId?: string; role?: string }) {
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const { locale } = useLocale();

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;

    async function load() {
      const response = await fetch("/api/notifications");
      const data = (await response.json()) as { notifications: NotificationDTO[] };
      if (active) {
        setNotifications(data.notifications);
      }
    }

    load();
    const interval = window.setInterval(load, 30000);
    const pusher = getPusherClient();
    const channels = [
      pusher?.subscribe(`private-user-${userId}`),
      role === "admin" ? pusher?.subscribe("private-role-admin") : null,
    ];

    channels.forEach((channel) => {
      channel?.bind("notification:new", (payload: { notification: NotificationDTO }) => {
        setNotifications((current) => [payload.notification, ...current]);
      });
      channel?.bind("order:new", load);
      channel?.bind("payment:updated", load);
    });

    return () => {
      active = false;
      window.clearInterval(interval);
      channels.forEach((channel) => {
        if (channel) {
          pusher?.unsubscribe(channel.name);
        }
      });
    };
  }, [role, userId]);

  const unread = useMemo(
    () => notifications.filter((notification) => !notification.readAt).length,
    [notifications],
  );

  if (!userId) {
    return null;
  }

  return (
    <a
      href={role === "admin" ? "/admin/notifications" : "/account/orders"}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-zinc-900 shadow-sm backdrop-blur transition hover:bg-white"
      aria-label={locale === "en" ? "Notifications" : "Мэдэгдэл"}
    >
      <Bell className="h-4 w-4" />
      <span
        className={cn(
          "absolute -right-1 -top-1 min-w-5 rounded-full bg-rose-600 px-1.5 py-0.5 text-center text-[10px] font-bold text-white",
          unread === 0 && "hidden",
        )}
      >
        {unread}
      </span>
    </a>
  );
}
