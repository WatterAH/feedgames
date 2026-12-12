export type ReportReason = "spam" | "harassment" | "nsfw" | "other";

export interface Report {
  id: string;
  reporter_id: string;
  user_id: string;
  post_id: string | null;
  reason: ReportReason;
  status: "open" | "resolved";
  created_at: string;
}
