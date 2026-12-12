import React from "react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  details: string;
  selected: boolean;
  onSelect(): void;
}

const Reason: React.FC<Props> = ({ label, details, selected, onSelect }) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex flex-col items-start gap-y-1 w-full p-3 text-left rounded-xl border border-(--border) transition-all duration-300 active:scale-95",
        selected ? "bg-(--hover) border-(--text)" : "hover:bg-(--hover)",
      )}
    >
      <p className="font-semibold text-(--text)">{label}</p>
      <p className="text-xs text-(--placeholder)">{details}</p>
    </button>
  );
};

export default Reason;
