export type ReportReason = "spam" | "harassment" | "nsfw" | "other";

export interface Report {
  reason: ReportReason;
  userId?: string;
  postId?: string;
}
