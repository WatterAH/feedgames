import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { getCover, Theme, themeKeys, themes } from "@/constants/themes";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  current: Theme;
  onChange: (theme: Theme) => void;
}

const Themes: React.FC<Props> = ({ current, onChange }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const selected = selectedRef.current;
    if (!row || !selected) return;

    const center = selected.offsetLeft + selected.offsetWidth / 2;
    row.scrollLeft = center - row.clientWidth / 2;
  }, []);

  return (
    <div className="flex flex-col gap-y-2">
      <span className="text-sm font-semibold">Tema de perfil</span>
      <div
        ref={rowRef}
        className="relative flex gap-x-2 -mx-4 px-4 scroll-px-4 pt-1 pb-1 md:pb-3 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:[scrollbar-width:thin] md:[scrollbar-color:color-mix(in_srgb,var(--text),transparent_75%)_transparent] md:[&::-webkit-scrollbar]:block"
      >
        {themeKeys.map((key) => {
          const cover = getCover(key);
          const selected = key === current;

          return (
            <button
              key={key}
              ref={selected ? selectedRef : undefined}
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
