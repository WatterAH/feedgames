import React, { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import { useInstall } from "@/context/InstallContext";
import { usePush } from "@/context/PushContext";

const Invite = () => {
  const { supported, enabled, enable } = usePush();
  const { installable, install } = useInstall();
  const [closed, setClosed] = useState(true);
  const available = supported ? !enabled : installable;

  useEffect(() => {
    const isBlocked = supported && Notification.permission === "denied";
    const wasClosed = localStorage.getItem("push-invite") === "closed";

    setClosed(isBlocked || wasClosed);
  }, [supported]);

  const handleClose = () => {
    localStorage.setItem("push-invite", "closed");
    setClosed(true);
  };

  if (closed || !available) return null;

  return (
    <div className="relative flex items-center gap-x-3 m-4 p-3 rounded-2xl border border-(--border) text-(--text)">
      <BellRing size={20} className="shrink-0" />
      <p className="flex-1 text-sm">
        {supported
          ? "Entérate de respuestas y mensajes aunque no tengas Feedgames abierta."
          : "Agrega Feedgames a tu inicio para recibir notificaciones."}
      </p>
      <button
        type="button"
        onClick={supported ? enable : install}
        className="shrink-0 px-4 py-2 text-sm font-semibold rounded-xl bg-(--text) text-(--foreground) active:scale-90 transition-transform duration-200"
      >
        {supported ? "Activar" : "Ver cómo"}
      </button>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={handleClose}
        className="shrink-0 p-1 rounded-full text-(--placeholder) hover:bg-(--hover) transition-all duration-500"
      >
        <X size={18} />
      </button>
    </div>
  );
};

export default Invite;
