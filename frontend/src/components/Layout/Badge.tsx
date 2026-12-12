import React from "react";
import { BadgeCheck, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  bot?: boolean;
  followers: number;
  large?: boolean;
}

const Badge: React.FC<Props> = ({ bot, followers, large }) => {
  if (bot) {
    return (
      <span
        title="Esta cuenta es un bot"
        className={cn(
          "flex items-center gap-x-0.5 rounded-full bg-violet-500 text-white font-bold tracking-wide",
          large ? "px-2 py-0.5 text-xs" : "px-1.5 text-[10px] mt-0.5",
        )}
      >
        <Bot size={large ? 14 : 11} strokeWidth={2.5} />
        BOT
      </span>
    );
  }

  if (followers <= 2) return null;

  return (
    <BadgeCheck
      fill="#38bdf8"
      className={cn("text-white", large ? "h-8" : "h-4 w-4 mt-1")}
    />
  );
};

export default Badge;
