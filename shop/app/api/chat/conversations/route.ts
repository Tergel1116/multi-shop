import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { getOrCreateConversation } from "@/lib/data/chat";

export async function POST() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversation = await getOrCreateConversation(user.id);
  return NextResponse.json({ conversation });
}
