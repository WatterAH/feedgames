import request from "@/lib/request";
import { Clip } from "@/interfaces/Clip";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class ClipRouter {
  private url = `${URL}/clips`;

  async find(url: string): Promise<Clip> {
    return request.get(`${this.url}?url=${encodeURIComponent(url)}`);
  }
}

const clipRouter = new ClipRouter();

export default clipRouter;
