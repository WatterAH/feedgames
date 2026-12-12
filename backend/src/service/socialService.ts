import { supabase } from "../middlewares/connection";
import { Report } from "../interfaces/Report";
import userService from "./userService";

class SocialService {
  private readonly duplicate = "23505";

  async interact(id_user: string, id_post: string, table: "liked" | "saved") {
    const { error } = await supabase.from(table).insert([{ id_post, id_user }]);

    return error ? false : true;
  }

  async uninteract(id_user: string, id_post: string, table: "liked" | "saved") {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id_user", id_user)
      .eq("id_post", id_post);

    return error ? false : true;
  }

  async vote(id_user: string, id_post: string, option: number) {
    const { error } = await supabase
      .from("votes")
      .upsert([{ id_post, id_user, option }], {
        onConflict: "id_post,id_user",
      });

    return !error;
  }

  async follow(id_follower: string, id_followed: string) {
    const data = { id_follower, id_followed };
    const { error } = await supabase.from("follows").insert([data]);

    return error ? false : true;
  }

  async unfollow(id_follower: string, id_followed: string) {
    const { error } = await supabase
      .from("follows")
      .delete()
      .eq("id_follower", id_follower)
      .eq("id_followed", id_followed);

    return error ? false : true;
  }

  async block(id_blocker: string, id_blocked: string) {
    const data = { id_blocker, id_blocked };
    const { error } = await supabase
      .from("blocks")
      .upsert([data], { ignoreDuplicates: true });

    return !error;
  }

  async unblock(id_blocker: string, id_blocked: string) {
    const { error } = await supabase
      .from("blocks")
      .delete()
      .eq("id_blocker", id_blocker)
      .eq("id_blocked", id_blocked);

    return !error;
  }

  async blocked(userId: string): Promise<string[]> {
    if (!userId) return [];

    const { data, error } = await supabase
      .from("blocks")
      .select("id_blocked")
      .eq("id_blocker", userId);

    if (error) return [];

    return data.map((row) => row.id_blocked);
  }

  async hidden(userId: string): Promise<string[]> {
    const [blocked, deactivated] = await Promise.all([
      this.blocked(userId),
      userService.deactivated(),
    ]);

    return [...blocked, ...deactivated];
  }

  async isBlocked(userId: string, others: string[]): Promise<boolean> {
    const ids = `(${others.join(",")})`;
    const byMe = `and(id_blocker.eq.${userId},id_blocked.in.${ids})`;
    const byThem = `and(id_blocked.eq.${userId},id_blocker.in.${ids})`;

    const { data, error } = await supabase
      .from("blocks")
      .select("id_blocker")
      .or(`${byMe},${byThem}`)
      .limit(1);

    if (error) return true;

    return data.length > 0;
  }

  async report(report: Partial<Report>) {
    const { error } = await supabase.from("reports").insert([report]);

    return !error || error.code === this.duplicate;
  }
}

export default new SocialService();
