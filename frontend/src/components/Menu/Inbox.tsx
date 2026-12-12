import React from "react";
import { MessageCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import { RootState } from "@/store/store";
import { useUser } from "@/context/AuthContext";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { defaultUser } from "@/interfaces/User";
import { cn } from "@/lib/utils";

const Inbox = () => {
  const { user } = useUser();
  const { triggerAlert } = useAuthReminder();
  const pathname = usePathname();
  const unread = useSelector((state: RootState) => state.inbox.hasUnread);
  const isCurrent = pathname.includes("/party");

  const handleClick = () => {
    if (user.id === defaultUser.id) return triggerAlert("cantInbox");
    if (pathname === "/party") return;

    window.history.pushState(null, "", "/party");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Mensajes"
      className={cn(
        "relative grid place-items-center size-11 pointer-events-auto rounded-full border border-(--text)/10 backdrop-blur-xl shadow-xl active:scale-90 transition-all duration-300",
        isCurrent
          ? "bg-(--text) text-(--foreground)"
          : "bg-(--foreground)/70 text-(--text)",
      )}
    >
      <MessageCircle size={20} />
      {unread && (
        <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-red-500 ring-2 ring-(--foreground)" />
      )}
    </button>
  );
};

export default Inbox;
