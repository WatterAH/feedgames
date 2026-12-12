import request from "@/lib/request";
import { ContentObject, PostInterface, ProfileFilter } from "@/interfaces/Post";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

class PostRouter {
  private url = `${URL}/posts`;

  async list(
    type: string,
    userId: string,
    page: number,
    limit: number,
    targetId?: string,
    filter: ProfileFilter = "posts",
  ): Promise<PostInterface[]> {
    return request.get(
      `${this.url}/list/${type}?request_id=${userId}&page=${page}&limit=${limit}&target_id=${targetId}&filter=${filter}`,
    );
  }

  async find(
    id: string,
    userId: string,
    token?: string,
  ): Promise<PostInterface> {
    return request.get(`${this.url}/${id}?userId=${userId}`, token);
  }

  async create(
    userId: string,
    text: string,
    content: ContentObject,
    parentId?: string,
  ): Promise<PostInterface> {
    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("text", text);
    formData.append("content", this.serialize(content));
    if (parentId) formData.append("parentId", parentId);
    if (content?.type == "image") formData.append("image", content.data);

    return request.post(this.url, formData, true);
  }

  async delete(id: string): Promise<void> {
    return request.delete(`${this.url}/${id}`);
  }

  async update(
    id: string,
    post: Partial<PostInterface>,
  ): Promise<PostInterface> {
    return request.put(`${this.url}/${id}`, JSON.stringify(post));
  }

  async replies(
    parentId: string,
    userId: string,
    page: number,
    limit: number,
  ): Promise<PostInterface[]> {
    return request.get(
      `${this.url}/replies/${parentId}?userId=${userId}&page=${page}&limit=${limit}`,
    );
  }

  private serialize(content: ContentObject) {
    switch (content?.type) {
      case "valorant": {
        const { matchId } = content.data;
        return JSON.stringify({ type: "valorant", data: { matchId } });
      }
      case "clip": {
        const { url } = content.data;
        return JSON.stringify({ type: "clip", data: { url } });
      }
      case "music": {
        const { id, start, end } = content.data;
        const data = { id, start, seconds: end - start };
        return JSON.stringify({ type: "music", data });
      }
      default:
        return JSON.stringify(content);
    }
  }
}

const postRouter = new PostRouter();

export default postRouter;
