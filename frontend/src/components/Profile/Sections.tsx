import React from "react";
import { ProfileFilter } from "@/interfaces/Post";
import { cn } from "@/lib/utils";

interface Props {
  current: ProfileFilter;
  onChange: (section: ProfileFilter) => void;
}

const sections: { id: ProfileFilter; label: string }[] = [
  { id: "posts", label: "Posts" },
  { id: "replies", label: "Respuestas" },
  { id: "clip", label: "Clips" },
];

const Sections: React.FC<Props> = ({ current, onChange }) => {
  return (
    <nav className="flex border-b border-(--border)">
      {sections.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            "relative flex-1 h-12 text-sm font-semibold transition-colors duration-300",
            current === id ? "text-(--text)" : "text-(--placeholder)",
          )}
        >
          {label}
          {current === id && (
            <span className="absolute inset-x-0 bottom-0 h-px bg-(--text) animate-in fade-in duration-300" />
          )}
        </button>
      ))}
    </nav>
  );
};

export default Sections;
