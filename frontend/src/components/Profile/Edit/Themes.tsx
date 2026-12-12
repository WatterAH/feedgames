import React from "react";
import Image from "next/image";
import { getCover, Theme, themeKeys, themes } from "@/constants/themes";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  current: Theme;
  onChange: (theme: Theme) => void;
}

const Themes: React.FC<Props> = ({ current, onChange }) => {
  return (
    <div className="flex flex-col gap-y-2">
      <span className="text-sm font-semibold">Tema de perfil</span>
      <div className="flex gap-x-2 -mx-4 px-4 py-1 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {themeKeys.map((key) => {
          const cover = getCover(key);
          const selected = key === current;

          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className="flex flex-col items-center gap-y-1.5 shrink-0 snap-start active:scale-95 transition-all duration-300"
            >
              <span
                className={cn(
                  "relative block w-28 h-16 rounded-xl overflow-hidden bg-(--background) border border-(--border) transition-all duration-300",
                  selected &&
                    "ring-2 ring-(--text) ring-offset-2 ring-offset-(--foreground)",
                )}
              >
                {cover && (
                  <Image
                    src={cover.image}
                    unoptimized
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                )}
                {selected && (
                  <span className="absolute top-1 right-1 grid place-items-center size-5 rounded-full bg-white text-black">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "text-xs",
                  selected
                    ? "text-(--text) font-semibold"
                    : "text-(--placeholder)",
                )}
              >
                {key === "default" ? "Sin tema" : themes[key].name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Themes;
