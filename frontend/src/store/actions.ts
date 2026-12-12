export const UPDATE_POST_INTERACTION = "UPDATE_POST_INTERACTION";
export const REMOVE_POST = "REMOVE_POST";
export const ADD_POST = "ADD_POST";
export const RESET_ALL = "RESET_ALL";
export const UPDATE_POST = "UPDATE_POST";
export const READ_PARTY = "READ_PARTY";
export const HIDE_AUTHOR = "HIDE_AUTHOR";

type InteractionType = "like" | "save" | "unlike" | "unsave";

export interface UpdatePostInteractionAction {
  type: typeof UPDATE_POST_INTERACTION;
  payload: {
    postId: string;
    type: InteractionType;
  };
}

export const updatePostInteraction = (
  postId: string,
  type: InteractionType,
) => ({
  type: UPDATE_POST_INTERACTION,
  payload: { postId, type },
});

export interface RemovePostAction {
  type: typeof REMOVE_POST;
  payload: string;
}

export const deletePost = (postId: string) => ({
  type: REMOVE_POST,
  payload: postId,
});

export interface HideAuthorAction {
  type: typeof HIDE_AUTHOR;
  payload: string;
}

export const hideAuthor = (userId: string) => ({
  type: HIDE_AUTHOR,
  payload: userId,
});

export const resetAll = () => ({
  type: RESET_ALL,
});

export const readParty = () => ({
  type: READ_PARTY,
});

export interface UpdatePostAction {
  type: typeof UPDATE_POST;
  payload: {
    postId: string;
    text: string;
  };
}

export const updatePost = (postId: string, text: string) => ({
  type: UPDATE_POST,
  payload: { postId, text },
});
