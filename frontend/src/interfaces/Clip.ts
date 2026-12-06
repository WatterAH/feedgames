export type ClipProvider = "medal" | "twitch" | "youtube";

export interface Clip {
  provider: ClipProvider;
  id: string;
  image: string | null;
}

export interface ClipLink extends Clip {
  url: string;
}
