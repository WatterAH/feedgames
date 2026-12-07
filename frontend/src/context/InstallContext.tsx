import React, { createContext, useContext, useEffect, useState } from "react";
import InstallGuide from "@/components/Menu/InstallGuide";
import { InstallPrompt, needsGuide } from "@/lib/install";

interface InstallContextProps {
  installable: boolean;
  install: () => void;
}

const defaultInstallContext: InstallContextProps = {
  installable: false,
  install: () => {},
};

const InstallContext = createContext<InstallContextProps>(
  defaultInstallContext,
);

export const InstallProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [guided, setGuided] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setGuided(needsGuide());

    const handlePrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const handleInstalled = () => setPrompt(null);

    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const install = () => {
    if (!prompt) return setOpen(true);

    prompt.prompt();
    setPrompt(null);
  };

  return (
    <InstallContext.Provider
      value={{ installable: guided || prompt !== null, install }}
    >
      {children}
      <InstallGuide open={open} setOpen={setOpen} />
    </InstallContext.Provider>
  );
};

export const useInstall = () => {
  return useContext(InstallContext);
};
