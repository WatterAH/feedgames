import { YouTubeApi } from "@/interfaces/YouTube";

let api: Promise<YouTubeApi> | null = null;

const loadApi = () =>
  new Promise<YouTubeApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = null;
      script.remove();
      reject(new Error("YouTube no cargó"));
    };
    document.head.append(script);
  });

export const getApi = () => {
  api ??= loadApi();
  return api;
};

// Safari only plays with sound if the player was ready before the tap.
export const needsPreload = () => navigator.vendor.startsWith("Apple");

export const getCover = (id: string) =>
  `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
