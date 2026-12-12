import request from "@/lib/request";
import { Interaction } from "@/interfaces/Post";
import { Poll } from "@/interfaces/Poll";
import { Report } from "@/interfaces/Report";

const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class InteractionRouter {
  private url = `${URL}/social`;

  async interact(action: Interaction) {
    request.post(`${this.url}/interact/${action.type}`, JSON.stringify(action));
  }

  async uninteract(type: "liked" | "saved", userId: string, postId: string) {
    request.delete(`${this.url}/unInteract/${type}`, { userId, postId });
  }

  async vote(postId: string, option: number): Promise<Poll> {
    return request.post(`${this.url}/vote`, JSON.stringify({ postId, option }));
  }

  async follow(followerId: string, followedId: string) {
    request.post(
      `${this.url}/follow`,
      JSON.stringify({ followerId, followedId }),
    );
  }

  async unfollow(followerId: string, followedId: string) {
    request.delete(`${this.url}/unFollow`, { followerId, followedId });
  }

  block(userId: string): Promise<boolean> {
    return request.post(`${this.url}/block`, JSON.stringify({ userId }));
  }

  unblock(userId: string): Promise<boolean> {
    return request.delete(`${this.url}/unBlock`, { userId });
  }

  report(report: Report): Promise<boolean> {
    return request.post(`${this.url}/report`, JSON.stringify(report));
  }
}

const interactionRouter = new InteractionRouter();

export default interactionRouter;
