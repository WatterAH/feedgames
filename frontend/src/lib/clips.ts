import { ClipProvider } from "@/interfaces/Clip";

export const getPlayerUrl = (provider: ClipProvider, id: string) => {
  switch (provider) {
    case "medal":
      return `https://medal.tv/games/requested/clip/${id}?autoplay=1`;
    case "twitch": {
      const parent = window.location.hostname;
      return `https://clips.twitch.tv/embed?clip=${id}&parent=${parent}&autoplay=true`;
    }
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
  }
};
