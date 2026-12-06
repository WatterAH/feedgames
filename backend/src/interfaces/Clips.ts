export interface Clip {
  provider: ClipProvider;
  id: string;
}

export type ClipProvider = "medal" | "twitch" | "youtube";
