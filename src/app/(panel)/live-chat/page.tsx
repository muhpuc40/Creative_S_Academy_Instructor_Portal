import { LiveChat } from "@/components/chat/LiveChat";

/** /live-chat : the instructor's group chats (?group=5 opens one). Everything loads in the browser. */
export const metadata = { title: "Live chat" };

export default function LiveChatPage() {
  return <LiveChat />;
}
