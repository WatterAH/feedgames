import React from "react";
import { LucideIcon } from "lucide-react";

interface Props {
  Icon: LucideIcon;
  label: string;
}

const Option: React.FC<Props> = ({ Icon, label }) => {
  return (
    <div className="flex flex-col gap-y-2 p-2 rounded-2xl bg-(--text)/10">
      <div className="flex items-center gap-x-3 px-3 pt-1">
        <span className="size-4 rounded bg-(--text)/15" />
        <span className="w-28 h-2 rounded-full bg-(--text)/15" />
      </div>
      <div className="flex items-center gap-x-3 px-3 py-2 rounded-xl bg-(--text) text-(--foreground) text-sm font-semibold">
        <Icon size={18} />
        {label}
      </div>
    </div>
  );
};

export default Option;
