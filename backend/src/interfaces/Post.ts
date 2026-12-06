import { User } from "./User";

export type ContentTypes =
  "image" | "valorant" | "pixelart" | "clip" | "textonly";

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
  responsed: { count: number }[];
  responses: PostInterface[];
  isCommented: boolean;
  [key: string]: any;
}
