import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { getConversationWithMessages } from "@/lib/data/chat";
import { getPusherServer } from "@/lib/services/realtime";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const pusher = getPusherServer();

  if (!user || !pusher) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const socketId = String(formData.get("socket_id") ?? "");
  const channelName = String(formData.get("channel_name") ?? "");
  const isOwnUserChannel = channelName === `private-user-${user.id}`;
  let canReadChat = false;

  if (channelName.startsWith("private-chat-")) {
    if (user.role === "admin") {
      canReadChat = true;
    } else {
      const conversationId = channelName.replace("private-chat-", "");
      const conversation = await getConversationWithMessages(conversationId);
      canReadChat = conversation?.userId === user.id;
    }
  }

  const isAdminChannel = user.role === "admin" && channelName === "private-role-admin";

  if (!isOwnUserChannel && !isAdminChannel && !canReadChat) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const auth = pusher.authorizeChannel(socketId, channelName);
  return NextResponse.json(auth);
}
