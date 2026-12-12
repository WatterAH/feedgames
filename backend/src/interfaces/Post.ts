import { User } from "./User";

export type ContentTypes =
  "image" | "valorant" | "pixelart" | "clip" | "poll" | "music" | "textonly";

export interface PostContent {
  type: ContentTypes;
  data: any;
}

export interface Likes {
  id_user: string;
}

export interface Saves {
  id_user: string;
}

export interface Vote {
  id_user: string;
  option: number;
}

export interface Comments {
  id: string;
  id_user: string;
}

export interface PostInterface {
  id: string;
  created_at: string;
  text: string;
  content: PostContent[];
  tags: string[];
  order: string;
  user: User;
  user_id: string;
  publicUrl: string | null;
  liked: Likes[];
  saved: Saves[];
  votes: Vote[];
  responsed: { count: number }[];
  responses: PostInterface[];
  isCommented: boolean;
  [key: string]: any;
}

export type ProfileFilter = "posts" | "replies" | "clip";
