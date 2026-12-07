import request from "@/lib/request";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class PushRouter {
  private url = `${URL}/push`;

  async key(): Promise<string> {
    return request.get(this.url);
  }

  async save(subscription: PushSubscription): Promise<boolean> {
    return request.post(this.url, JSON.stringify(subscription));
  }

  async delete(endpoint: string): Promise<boolean> {
    return request.delete(this.url, { endpoint });
  }
}

const pushRouter = new PushRouter();

export default pushRouter;
