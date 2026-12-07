import { Song } from "../interfaces/Music";

interface Search {
  songs: Song[];
  expiresAt: number;
}

const entities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

const decode = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => entities[entity]);

const getArtist = (channel: string) => channel.replace(/ - Topic$/, "");

class MusicService {
  private readonly timeout = 5000; // 5 s
  private readonly cacheTime = 24 * 60 * 60 * 1000; // 1 day
  private readonly musicCategory = "10";
  private readonly searches = new Map<string, Search>();

  // YouTube only allows 100 searches per day for the whole app.
  async search(text: string): Promise<Song[] | null> {
    const key = text.toLowerCase();
    const saved = this.searches.get(key);
    if (saved && saved.expiresAt > Date.now()) return saved.songs;

    const data = await this.request(
      "https://www.googleapis.com/youtube/v3/search",
      {
        part: "snippet",
        type: "video",
        videoCategoryId: this.musicCategory,
        videoEmbeddable: "true",
        regionCode: "MX",
        maxResults: "15",
        q: text,
        key: process.env.YOUTUBE_API_KEY ?? "",
      },
    );
    if (!data?.items) return null;

    const songs: Song[] = data.items.map(({ id, snippet }: any) => ({
      id: id.videoId,
      title: decode(snippet.title),
      artist: getArtist(decode(snippet.channelTitle)),
    }));

    this.searches.set(key, { songs, expiresAt: Date.now() + this.cacheTime });
    return songs;
  }

  async find(id: string): Promise<Song | null> {
    const data = await this.request("https://www.youtube.com/oembed", {
      url: `https://www.youtube.com/watch?v=${id}`,
      format: "json",
    });
    if (!data?.title) return null;

    return { id, title: data.title, artist: getArtist(data.author_name ?? "") };
  }

  private async request(url: string, params: Record<string, string>) {
    try {
      const searchParams = new URLSearchParams(params);
      const res = await fetch(`${url}?${searchParams.toString()}`, {
        signal: AbortSignal.timeout(this.timeout),
      });
      if (!res.ok) return null;

      return await res.json();
    } catch (error) {
      return null;
    }
  }
}

export default new MusicService();
