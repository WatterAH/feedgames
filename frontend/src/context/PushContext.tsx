import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@/context/AuthContext";
import { defaultUser } from "@/interfaces/User";
import { isPushSupported, subscribe, unsubscribe } from "@/lib/push";

interface PushContextProps {
  supported: boolean;
  enabled: boolean;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
}

const defaultPushContext: PushContextProps = {
  supported: false,
  enabled: false,
  enable: async () => {},
  disable: async () => {},
};

const PushContext = createContext<PushContextProps>(defaultPushContext);

export const PushProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useUser();
  const router = useRouter();
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) return;

    setSupported(true);

    const handleMessage = (e: MessageEvent) => router.push(e.data.url);
    navigator.serviceWorker.addEventListener("message", handleMessage);

    return () => {
      navigator.serviceWorker.removeEventListener("message", handleMessage);
    };
  }, [router]);

  useEffect(() => {
    const wasEnabled =
      user.id !== defaultUser.id &&
      isPushSupported() &&
      Notification.permission === "granted" &&
      localStorage.getItem("push") === user.id;

    setEnabled(wasEnabled);
    if (!wasEnabled) return;

    subscribe().catch(() => setEnabled(false));
  }, [user.id]);

  const enable = async () => {
    const permission = await Notification.requestPermission();
    if (permission === "denied") {
      toast.error("Las tienes bloqueadas. Permítelas en los ajustes");
      return;
    }
    if (permission !== "granted") return;

    const activate = async () => {
      await subscribe();

      localStorage.setItem("push", user.id);
      setEnabled(true);
    };

    toast.promise(activate(), {
      loading: "Activando notificaciones...",
      success: "¡Listo! Te avisaremos cuando pase algo",
      error: "No pudimos activar las notificaciones",
    });
  };

  const disable = async () => {
    localStorage.removeItem("push");
    setEnabled(false);

    await unsubscribe();
    toast("Ya no te mandaremos notificaciones aquí");
  };

  return (
    <PushContext.Provider value={{ supported, enabled, enable, disable }}>
      {children}
    </PushContext.Provider>
  );
};

export const usePush = () => {
  return useContext(PushContext);
};
