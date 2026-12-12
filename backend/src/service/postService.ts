import { supabase } from "../middlewares/connection";
import {
  ContentTypes,
  PostContent,
  PostInterface,
  ProfileFilter,
} from "../interfaces/Post";
import { PostgrestError } from "@supabase/supabase-js";
import { excluded } from "../libs/blocks";

class PostService {
  private readonly table = "posts" as const;
  private readonly query =
    "*, liked(id_user), saved(id_user), votes(id_user, option), user:users(id, username, pfp, name, bot, followers:follows!follows_id_followed_fkey(id_follower)), responsed:posts!parentId(count), content(type, data)" as const;
  private readonly replyQuery =
    `${this.query}, parent:parentId(${this.query})` as const;
  private readonly mediaQuery =
    "*, liked(id_user), saved(id_user), votes(id_user, option), user:users(id, username, pfp, name, bot, followers:follows!follows_id_followed_fkey(id_follower)), responsed:posts!parentId(count), content!inner(type, data)" as const;

  async list(
    limit: number,
    page: number,
    hidden: string[],
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(this.table)
      .select(this.query)
      .not("user_id", "in", excluded(hidden))
      .range(page * limit, page * limit + limit - 1)
      .order("order", { ascending: false })
      .is("parentId", null);

    return { data, error };
  }

  async from(
    userId: string,
    limit: number,
    page: number,
    filter: ProfileFilter = "posts",
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    if (filter === "clip") return this.withContent(userId, limit, page, filter);

    if (filter === "replies") return this.repliesFrom(userId, limit, page);

    const { data, error } = await supabase
      .from(this.table)
      .select(this.query)
      .eq("user_id", userId)
      .range(page * limit, page * limit + limit - 1)
      .order("order", { ascending: false })
      .is("parentId", null);

    return { data, error };
  }

  private async repliesFrom(
    userId: string,
    limit: number,
    page: number,
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(this.table)
      .select(this.replyQuery)
      .eq("user_id", userId)
      .range(page * limit, page * limit + limit - 1)
      .order("order", { ascending: false })
      .not("parentId", "is", null);

    return { data, error };
  }

  private async withContent(
    userId: string,
    limit: number,
    page: number,
    type: ContentTypes,
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(this.table)
      .select(this.mediaQuery)
      .eq("user_id", userId)
      .eq("content.type", type)
      .range(page * limit, page * limit + limit - 1)
      .order("order", { ascending: false })
      .is("parentId", null);

    return { data, error };
  }

  async interacted(
    type: "liked" | "saved",
    userId: string,
    limit: number,
    page: number,
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(type)
      .select(`p:posts(${this.query})`)
      .eq("id_user", userId)
      .range(page * limit, page * limit + limit - 1);

    if (error) return { data: null, error };

    return {
      data: data.map((item: any) => item.p),
      error: null,
    };
  }

  async top(
    limit: number,
    hidden: string[],
  ): Promise<{ data: PostInterface[] | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .rpc("get_top_liked_posts")
      .select(this.query)
      .not("user_id", "in", excluded(hidden))
      .limit(limit);

    return { data, error };
  }

  async find(
    id: string,
  ): Promise<{ data: PostInterface | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("posts")
      .select(this.query)
      .eq("id", id)
      .single();

    return { data, error };
  }

  async search(
    query: string,
    hidden: string[],
  ): Promise<{ data: PostInterface[] | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("posts")
      .select(this.query)
      .not("user_id", "in", excluded(hidden))
      .ilike("text", `%${query}%`);

    return { data, error };
  }

  async replies(
    parent: string,
    limit: number,
    page: number,
    hidden: string[],
  ): Promise<{
    data: PostInterface[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from("posts")
      .select(this.query)
      .not("user_id", "in", excluded(hidden))
      .eq("parentId", parent)
      .range(page * limit, page * limit + limit - 1)
      .order("order", { ascending: false });

    return { data, error };
  }

  async create(
    post: Partial<PostInterface>,
  ): Promise<{ data: PostInterface | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("posts")
      .insert([post])
      .select(this.query)
      .single();

    return { data, error };
  }

  async content(parent: string, content: PostContent) {
    const { type, data } = content;
    const { error } = await supabase
      .from("content")
      .insert([{ parent, type, data }]);

    return !error;
  }

  async update(id: string, post: Partial<PostInterface>) {
    const { error } = await supabase
      .from("posts")
      .update([{ edited: true, ...post }])
      .eq("id", id)
      .select(this.query)
      .single();

    return error ? false : true;
  }

  async delete(id: string) {
    const { error } = await supabase.from("posts").delete().eq("id", id);

    return error ? false : true;
  }
}

export default new PostService();
