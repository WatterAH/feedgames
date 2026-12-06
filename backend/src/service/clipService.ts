import { Image } from "../libs/files";
import { Clip } from "../interfaces/Clips";

class ClipService {
  private readonly timeout = 5000; // 5 s

  async find({ provider, id }: Clip): Promise<string | null> {
    switch (provider) {
      case "medal":
        return this.oembed(
          "https://medal.tv/api/oembed",
          `https://medal.tv/clips/${id}`,
        );
      case "youtube":
        return this.oembed(
          "https://www.youtube.com/oembed",
          `https://www.youtube.com/watch?v=${id}`,
        );
      case "twitch":
        return this.twitch(id);
    }
  }

  async download(url: string): Promise<Image | null> {
    try {
      const res = await this.request(url);
      if (!res.ok) return null;

      const mimetype = res.headers.get("content-type");
      if (!mimetype?.startsWith("image/")) return null;

      const buffer = Buffer.from(await res.arrayBuffer());
      return { mimetype, buffer };
    } catch (error) {
      return null;
    }
  }

  private async oembed(endpoint: string, url: string): Promise<string | null> {
    try {
      const searchParams = new URLSearchParams({ url, format: "json" });
      const res = await this.request(`${endpoint}?${searchParams.toString()}`);
      if (!res.ok) return null;

      const data = await res.json();
      return data.thumbnail_url ?? null;
    } catch (error) {
      return null;
    }
  }

  // Twitch has no public oEmbed. Any channel name works in this URL, and
  // clips.twitch.tv omits the thumbnail the first time a clip is requested.
  private async twitch(id: string): Promise<string | null> {
    try {
      const res = await this.request(`https://www.twitch.tv/twitch/clip/${id}`);
      if (!res.ok) return null;

      const html = await res.text();
      const match = html.match(/"thumbnailUrl":(\[.*?\])/);
      if (!match) return null;

      const thumbnails: string[] = JSON.parse(match[1]);
      const medium = thumbnails.find((url) => url.includes("480x272"));
      return medium ?? thumbnails[0] ?? null;
    } catch (error) {
      return null;
    }
  }

  private request(url: string) {
    return fetch(url, { signal: AbortSignal.timeout(this.timeout) });
  }
}

export default new ClipService();
