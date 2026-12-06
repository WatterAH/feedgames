import { User } from "@/interfaces/User";
import { Match } from "@/interfaces/Valorant";
import request from "@/lib/request";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class ValRouter {
  private url = `${URL}/val`;

  async auth(): Promise<string> {
    return request.get(`${this.url}/auth`);
  }

  async unlink(userId: string): Promise<{ user: User; token: string }> {
    return request.delete(`${this.url}/unlink/${userId}`);
  }

  async list(): Promise<Match[]> {
    return request.get(`${this.url}/list`);
  }
}

const valRouter = new ValRouter();

export default valRouter;
