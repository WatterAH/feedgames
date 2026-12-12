import webpush from "web-push";
import { PostgrestError } from "@supabase/supabase-js";
import { Notification, PushSubscription } from "../interfaces/Push";
import { supabase } from "../middlewares/connection";

class PushService {
  private readonly table = "push_subscriptions" as const;
  private readonly subject = "https://feedgames.vercel.app";
  private readonly timeout = 5000; // 5 s
  private readonly lifetime = 24 * 60 * 60; // 1 day

  async list(userIds: string[]): Promise<{
    data: PushSubscription[] | null;
    error: PostgrestError | null;
  }> {
    const { data, error } = await supabase
      .from(this.table)
      .select("endpoint, keys")
      .in("user_id", userIds);

    return { data, error };
  }

  async save(userId: string, subscription: PushSubscription): Promise<boolean> {
    const { endpoint, keys } = subscription;
    const { error } = await supabase
      .from(this.table)
      .upsert([{ endpoint, keys, user_id: userId }], {
        onConflict: "endpoint",
      });

    return !error;
  }

  async delete(userId: string, endpoint: string): Promise<boolean> {
    const { error } = await supabase
      .from(this.table)
      .delete()
      .eq("user_id", userId)
      .eq("endpoint", endpoint);

    return !error;
  }

  async clear(userId: string): Promise<boolean> {
    const { error } = await supabase
      .from(this.table)
      .delete()
      .eq("user_id", userId);

    return !error;
  }

  async expire(endpoint: string): Promise<boolean> {
    const { error } = await supabase
      .from(this.table)
      .delete()
      .eq("endpoint", endpoint);

    return !error;
  }

  async send(userIds: string[], notification: Notification): Promise<void> {
    const isReady =
      process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY;
    if (!isReady || userIds.length === 0) return;

    try {
      const query = await this.list(userIds);
      if (!query.data) return;

      const payload = JSON.stringify(notification);
      await Promise.all(
        query.data.map((subscription) => this.deliver(subscription, payload)),
      );
    } catch (error: any) {
      console.error("Push failed:", error.message);
    }
  }

  private async deliver(
    subscription: PushSubscription,
    payload: string,
  ): Promise<void> {
    try {
      await webpush.sendNotification(subscription, payload, {
        TTL: this.lifetime,
        timeout: this.timeout,
        urgency: "high",
        vapidDetails: {
          subject: this.subject,
          publicKey: process.env.VAPID_PUBLIC_KEY!,
          privateKey: process.env.VAPID_PRIVATE_KEY!,
        },
      });
    } catch (error: any) {
      const isGone = [404, 410].includes(error.statusCode);
      if (!isGone) {
        console.error("Push failed:", error.statusCode ?? error.message);
        return;
      }

      await this.expire(subscription.endpoint);
    }
  }
}

export default new PushService();
