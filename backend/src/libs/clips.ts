import { Clip, ClipProvider } from "../interfaces/Clips";

const ALLOWED_PROVIDERS = new Map<string, ClipProvider>([
  ["medal.tv", "medal"],
  ["clips.twitch.tv", "twitch"],
  ["www.twitch.tv", "twitch"],
  ["twitch.tv", "twitch"],
  ["m.twitch.tv", "twitch"],
  ["youtu.be", "youtube"],
  ["www.youtube.com", "youtube"],
  ["youtube.com", "youtube"],
  ["m.youtube.com", "youtube"],
  ["music.youtube.com", "youtube"],
]);

const getClipID: Record<ClipProvider, (url: URL) => string | null> = {
  medal: (url) => {
    const [, , , section, id] = url.pathname.split("/");
    return section === "clips" ? id : null;
  },
  twitch: (url) => {
    const [, first, section, id] = url.pathname.split("/");
    if (url.host === "clips.twitch.tv") return first;

    return section === "clip" ? id : null;
  },
  youtube: (url) => {
    const [, section, id] = url.pathname.split("/");
    if (url.host === "youtu.be") return section;

    switch (section) {
      case "watch":
        return url.searchParams.get("v");
      case "shorts":
        return id;
      default:
        return null;
    }
  },
};

export const parseClip = (url: string): Clip | null => {
  const clipUrl = URL.parse(url);
  if (!clipUrl) return null;

  const provider = ALLOWED_PROVIDERS.get(clipUrl.host);
  if (!provider) return null;

  const id = getClipID[provider](clipUrl);
  if (!id || !/^[\w-]+$/.test(id)) return null;

  return { provider, id };
};
