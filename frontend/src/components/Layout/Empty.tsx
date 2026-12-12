import React, { PropsWithChildren } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyState {
  icon: LucideIcon;
  title: string;
  text?: string;
}

interface Props extends EmptyState, PropsWithChildren {
  full?: boolean;
}

const Empty: React.FC<Props> = ({
  icon: Icon,
  title,
  text,
  full,
  children,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-y-4 px-6 py-16 text-center animate-in fade-in zoom-in-95 duration-500",
        full && "min-h-[60vh]",
      )}
    >
      <div className="relative size-20">
        <span className="absolute inset-0 rounded-3xl bg-(--border) -rotate-12 scale-90" />
        <span className="absolute inset-0 grid place-items-center rounded-3xl bg-(--foreground) border border-(--border) rotate-6 shadow-lg">
          <Icon size={32} className="text-(--text)" strokeWidth={1.75} />
        </span>
        <span className="absolute -top-1 -right-1 size-3 rounded-[3px] bg-[#facc15] rotate-12" />
        <span className="absolute -bottom-1 -left-2 size-2 rounded-[2px] bg-[#38bdf8]" />
      </div>
      <div className="flex flex-col gap-y-1 max-w-xs">
        <p className="font-semibold text-(--text)">{title}</p>
        {text && <p className="text-sm text-(--placeholder)">{text}</p>}
      </div>
      {children}
    </div>
  );
};

export default Empty;
