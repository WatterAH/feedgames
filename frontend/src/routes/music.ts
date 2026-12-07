import request from "@/lib/request";
import { Song } from "@/interfaces/Music";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class MusicRouter {
  private url = `${URL}/music`;

  async search(text: string): Promise<Song[]> {
    return request.get(`${this.url}?text=${encodeURIComponent(text)}`);
  }
}

const musicRouter = new MusicRouter();

export default musicRouter;
