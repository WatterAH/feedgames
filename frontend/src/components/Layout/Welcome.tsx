import React, { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { welcomeKey } from "@/constants/storage";
import {
  ChartBarBig,
  Clapperboard,
  Crosshair,
  Music4,
  PaletteIcon,
  X,
} from "lucide-react";

const features = [
  { label: "Partidas de Valorant", Icon: Crosshair },
  { label: "Clips", Icon: Clapperboard },
  { label: "Canciones", Icon: Music4 },
  { label: "Pixel art", Icon: PaletteIcon },
  { label: "Encuestas", Icon: ChartBarBig },
];

const Welcome: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(!localStorage.getItem(welcomeKey));
  }, []);

  const handleClose = () => {
    localStorage.setItem(welcomeKey, "1");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <section className="relative m-3 p-5 rounded-2xl border border-(--border) bg-(--background) text-(--text) animate-in fade-in slide-in-from-top-4 duration-500">
      <button
        onClick={handleClose}
        aria-label="Cerrar bienvenida"
        className="absolute top-3 right-3 rounded-full p-1.5 text-(--placeholder) hover:bg-(--hover) transition-all duration-300 active:scale-90"
      >
        <X size={18} />
      </button>

      <h2 className="font-pacifico text-2xl">Bienvenido a Feedgames</h2>
      <p className="mt-2 text-sm text-(--placeholder) font-inter">
        La red social para presumir tus jugadas. Mira lo que está publicando la
        comunidad y únete para compartir lo tuyo.
      </p>

      <ul className="flex flex-wrap gap-2 mt-4">
        {features.map(({ label, Icon }, index) => (
          <li
            key={label}
            style={{ animationDelay: `${150 + index * 70}ms` }}
            className="flex items-center gap-x-1.5 px-3 py-1.5 rounded-full border border-(--border) text-xs font-semibold animate-in fade-in zoom-in-90 fill-mode-backwards duration-300"
          >
            <Icon size={14} />
            {label}
          </li>
        ))}
      </ul>

      <div className="flex gap-x-2 mt-5">
        <Link
          href="/register"
          className={cn(
            "flex-1 flex items-center justify-center h-10 rounded-xl font-semibold text-sm",
            "bg-(--text) text-(--foreground) transition-all duration-300 active:scale-90",
          )}
        >
          Crear cuenta
        </Link>
        <Link
          href="/login"
          className="flex-1 flex items-center justify-center h-10 rounded-xl font-semibold text-sm border border-(--border) transition-all duration-300 active:scale-90"
        >
          Iniciar sesión
        </Link>
      </div>
    </section>
  );
};

export default Welcome;
