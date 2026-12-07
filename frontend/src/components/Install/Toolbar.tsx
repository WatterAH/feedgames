import { ChevronLeft, Copy, RotateCw, TextIcon } from "lucide-react";

const Toolbar = () => {
  return (
    <div className="flex items-center gap-x-2 text-(--placeholder)">
      <span className="flex items-center justify-center shrink-0 size-11 rounded-full bg-(--text)/10">
        <ChevronLeft size={20} />
      </span>
      <div className="flex-1 min-w-0 flex items-center justify-between gap-x-2 h-11 pl-1.5 pr-4 rounded-full bg-(--text)/10">
        <span className="flex items-center justify-center shrink-0 size-8 rounded-full bg-(--text) text-(--foreground)">
          <TextIcon size={18} />
        </span>
        <span className="min-w-0 truncate text-sm">feedgames</span>
        <RotateCw size={16} className="shrink-0" />
      </div>
      <span className="flex items-center justify-center shrink-0 size-11 rounded-full bg-(--text)/10">
        <Copy size={18} />
      </span>
    </div>
  );
};

export default Toolbar;
