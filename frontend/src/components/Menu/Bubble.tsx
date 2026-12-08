import React from "react";
import { ChevronLeft } from "lucide-react";
import { useBack } from "@/hooks/useBack";
import { cn } from "@/lib/utils";

interface Props {
  inside: boolean;
  docked: boolean;
}

const Bubble: React.FC<Props> = ({ inside, docked }) => {
  const back = useBack();

  const handleTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <button
      type="button"
      onClick={inside ? back : handleTop}
      aria-label={inside ? "Regresar" : "Ir arriba"}
      className={cn(
        "relative size-11 pointer-events-auto rounded-full border text-(--text) transition-all duration-500 ease-bubble motion-reduce:transition-none active:scale-90",
        docked
          ? "border-(--text)/10 bg-(--foreground)/70 backdrop-blur-xl shadow-xl"
          : "translate-x-[calc(50cqw-50%)] scale-140 border-transparent",
      )}
    >
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center pb-1 font-pacifico text-xl transition-all duration-500 ease-bubble motion-reduce:transition-none",
          inside && "-rotate-90 scale-0 opacity-0",
        )}
      >
        Fg
      </span>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center pr-0.5 transition-all duration-500 ease-bubble motion-reduce:transition-none",
          !inside && "rotate-90 scale-0 opacity-0",
        )}
      >
        <ChevronLeft size={26} />
      </span>
    </button>
  );
};

export default Bubble;
