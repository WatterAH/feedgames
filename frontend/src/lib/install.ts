export interface InstallPrompt extends Event {
  prompt(): Promise<void>;
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches;

const isIOS = () => {
  const { userAgent, platform, maxTouchPoints } = navigator;
  const isIPad = platform === "MacIntel" && maxTouchPoints > 1;

  return isIPad || /iPhone|iPad|iPod/.test(userAgent);
};

export const needsGuide = () => isIOS() && !isInstalled();
