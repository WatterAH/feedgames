import { PostgrestError } from "@supabase/supabase-js";
import { ExpiredUser, User, UserIdentifier } from "../interfaces/User";
import { mailData } from "../libs/recover-mail";
import { transporter } from "../middlewares/config";
import { supabase } from "../middlewares/connection";

class UserService {
  private readonly table = "users" as const;
  private readonly query =
    "*, followed:follows!follows_id_follower_fkey(count), followers:follows!follows_id_followed_fkey(id_follower)";

  async find(
    value: string,
    type: UserIdentifier,
  ): Promise<{ data: User | null; error: PostgrestError | null }>;

  async find(
    value: string,
    type: "search",
  ): Promise<{ data: User[] | null; error: PostgrestError | null }>;

  async find(
    value: string,
    type: UserIdentifier | "search",
  ): Promise<{ data: User | null | User[]; error: PostgrestError | null }> {
    const query = supabase.from(this.table).select(this.query);

    if (type === "search") {
      const pattern = JSON.stringify(`%${value}%`);

      const { data, error } = await query
        .or(`username.ilike.${pattern},name.ilike.${pattern}`)
        .limit(10);
      return { data, error };
    }

    const { data, error } = await query.eq(type, value).single();
    return { data, error };
  }

  async create(
    user: Partial<User>,
  ): Promise<{ data: User | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from(this.table)
      .insert([user])
      .select(this.query)
      .single();

    return { data, error };
  }

  async update(
    id: string,
    user: Partial<User>,
  ): Promise<{ data: User | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from(this.table)
      .update([user])
      .eq("id", id)
      .select(this.query)
      .single();

    return { data, error };
  }

  async delete(id: string) {
    const { error } = await supabase.from(this.table).delete().eq("id", id);

    return !error;
  }

  async deactivated(): Promise<string[]> {
    const { data, error } = await supabase
      .from(this.table)
      .select("id")
      .not("delete_at", "is", null);

    if (error) return [];

    return data.map((row) => row.id);
  }

  async expired(): Promise<{
    data: ExpiredUser[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(this.table)
      .select("id, pfp, posts(content(type, data))")
      .lt("delete_at", new Date().toISOString());

    return { data, error };
  }

  async sendMail(token: string | undefined, mail: string) {
    const data = mailData(mail, token);

    const result = await transporter.sendMail(data);

    return result;
  }
}

export default new UserService();
