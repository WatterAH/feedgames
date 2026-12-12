import { PostContent } from "./Post";

export interface Followed {
  count: number;
}

export interface Follower {
  id_follower: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  details: string;
  pfp: string | null;
  password: string;
  theme: string;
  riotId: any;
  created_at: string;
  delete_at?: string | null;
  followed: Followed[];
  followers: Follower[];
  [key: string]: any;
}

export interface ExpiredUser {
  id: string;
  pfp: string | null;
  posts: { content: PostContent[] | PostContent }[];
}

export type UserIdentifier = "id" | "username" | "email";
