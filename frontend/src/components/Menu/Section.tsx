import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  title?: string;
  docked: boolean;
}

const Section: React.FC<Props> = ({ title, docked }) => {
  const [shown, setShown] = useState(title);

  if (title && title !== shown) setShown(title);

  return (
    <div
      aria-hidden={!title}
      className={cn(
        "absolute left-1/2 flex items-center h-11 px-5 rounded-full border border-(--text)/10 bg-(--foreground)/70 backdrop-blur-xl shadow-xl text-sm font-semibold text-(--text) whitespace-nowrap transition-all duration-500 ease-bubble motion-reduce:transition-none",
        docked && !title
          ? "translate-x-[calc(22px-50cqw-50%)]"
          : "-translate-x-1/2",
        !title && "scale-50 opacity-0",
      )}
    >
      <span key={shown} className="animate-in fade-in-0 duration-500">
        {shown}
      </span>
    </div>
  );
};

export default Section;
