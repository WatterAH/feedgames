import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const minDuration = 750; // ms, lets the intro finish on fast loads

const pixels = ["#ff4655", "#38bdf8", "#facc15", "#4ade80"];

interface Props {
  done: boolean;
  onExit(): void;
}

const Splash: React.FC<Props> = ({ done, onExit }) => {
  const [ready, setReady] = useState(false);
  const leaving = done && ready;

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), minDuration);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const html = document.documentElement;

    html.classList.add("splash-lock");
    return () => html.classList.remove("splash-lock");
  }, []);

  const handleAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || !leaving) return;

    onExit();
  };

  return (
    <div
      onAnimationEnd={handleAnimationEnd}
      className={cn(
        "splash fixed inset-0 z-50 h-dvh flex flex-col items-center justify-center gap-y-6 overflow-hidden",
        leaving && "splash-exit",
      )}
    >
      <div className="relative flex items-center justify-center">
        <span className="splash-glow absolute size-40 rounded-full bg-(--text)" />
        <h1 className="splash-float relative font-pacifico text-7xl text-(--text)">
          <span className="splash-letter inline-block">F</span>
          <span
            className="splash-letter inline-block"
            style={{ animationDelay: "100ms" }}
          >
            g
          </span>
        </h1>
      </div>

      <p className="splash-name font-montserrat text-xs font-semibold uppercase text-(--placeholder)">
        Feedgames
      </p>

      <div className="flex gap-x-2" aria-hidden>
        {pixels.map((color, index) => (
          <span
            key={color}
            className="splash-pixel size-2.5 rounded-[3px]"
            style={{
              backgroundColor: color,
              animationDelay: `${400 + index * 100}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Splash;
