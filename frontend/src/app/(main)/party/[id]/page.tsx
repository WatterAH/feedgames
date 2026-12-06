import ChatPage from "@/components/Party/Chat/ChatPage";
import { defaultParty } from "@/interfaces/Party";
import { getSession } from "@/lib/client";
import partyRouter from "@/routes/party";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId, token } = await getSession();
  const { id } = await params;

  try {
    const party = await partyRouter.find(id, userId, token);

    const hasAccess = party.me.id === userId;

    if (!hasAccess) throw new Error("Unauthorized access");

    return <ChatPage {...party} />;
  } catch (error) {
    return <ChatPage {...defaultParty} error />;
  }
}
