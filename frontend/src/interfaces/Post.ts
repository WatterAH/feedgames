import { Clip, ClipLink } from "./Clip";
import { Music } from "./Music";
import { Poll, PollDraft } from "./Poll";
import { defaultUser, User } from "./User";
import { Match, MatchShowCase } from "./Valorant";

export interface PixelArtProps {
  gridSize: number;
  cells: string;
}

export const defaultPost: PostInterface = {
  id: "",
  text: "",
  order: "",
  user: defaultUser,
  user_id: "",
  liked: 0,
  isLiked: false,
  saved: 0,
  isSaved: false,
  responsed: 0,
  parentId: null,
  edited: false,
  content: { type: "textonly", data: null },
};

export type Interaction =
  | {
      type: "liked";
      userId: string;
      postId: string;
      postUser: string;
    }
  | {
      type: "saved";
      userId: string;
      postId: string;
    };

export interface PostInterface {
  id: string;
  text: string;
  order: string;
  user: User;
  user_id: string;
  liked: number;
  isLiked: boolean;
  saved: number;
  isSaved: boolean;
  responsed: number;
  parentId: string | null;
  edited: boolean;
  content:
    | { type: "image"; data: { url: string } }
    | { type: "valorant"; data: MatchShowCase }
    | { type: "pixelart"; data: { gridSize: number; cells: string } }
    | { type: "clip"; data: Clip }
    | { type: "poll"; data: Poll }
    | { type: "music"; data: Music }
    | { type: "textonly"; data: null };
  parent?: PostInterface | null;
}

export type ContentInterface =
  | { type: "image"; data: File }
  | { type: "valorant"; data: Match }
  | { type: "pixelart"; data: PixelArtProps }
  | { type: "clip"; data: ClipLink }
  | { type: "poll"; data: PollDraft }
  | { type: "music"; data: Music }
  | { type: "textonly"; data: null };

export type ContentObject = ContentInterface | null;

export type ProfileFilter = "posts" | "replies" | "clip";
