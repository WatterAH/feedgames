import shortUUID from "short-uuid";
import { isOpen } from "./polls";
import { Poll } from "../interfaces/Poll";
import { PostContent, PostInterface, Vote } from "../interfaces/Post";
import { ExpiredUser, User } from "../interfaces/User";
import { Alert } from "../interfaces/Alert";

const translator = shortUUID();

export const getContent = (post: PostInterface): PostContent => {
  const contents = Array.isArray(post.content) ? post.content : [post.content];

  return contents[0] ?? { type: "textonly", data: null };
};

export const processPoll = (poll: Poll, votes: Vote[], userId: string) => {
  const { options, endsAt } = poll;

  const vote = votes.find((vote) => vote.id_user === userId);
  const showResults = vote !== undefined || !isOpen(poll);

  const results = options.map(
    (_, i) => votes.filter((vote) => vote.option === i).length,
  );

  return {
    options,
    endsAt,
    total: votes.length,
    voted: vote?.option ?? null,
    results: showResults ? results : null,
  };
};

const processContent = (post: PostInterface, userId: string): PostContent => {
  const { type, data } = getContent(post);
  if (type !== "poll") return { type, data };

  return { type, data: processPoll(data, post.votes ?? [], userId) };
};

export const processPost = (post: PostInterface, userId: string) => {
  const {
    id,
    liked,
    saved,
    votes,
    content,
    user,
    responsed,
    user_id,
    ...rest
  } = post;
  const { followers, id: userIdInPost, ...userRest } = user;

  const userIdParsed = translator.fromUUID(user_id);

  return {
    id: translator.fromUUID(id),
    user_id: userIdParsed,
    user: {
      id: userIdParsed,
      followers: followers.length,
      ...userRest,
    },
    responsed: responsed[0].count,
    content: processContent(post, userId),
    liked: liked.length,
    isLiked: liked.some((like: any) => like.id_user == userId),
    saved: saved.length,
    isSaved: saved.some((save: any) => save.id_user == userId),
    ...rest,
  };
};

export const processReply = (
  post: PostInterface,
  userId: string,
  hidden: string[],
) => {
  const { parent, ...reply } = post;
  const visible = parent && !hidden.includes(parent.user_id);

  return {
    ...processPost(reply as PostInterface, userId),
    parent: visible ? processPost(parent, userId) : null,
  };
};

export const processUser = (
  user: User,
  requestId: string,
  blocked: string[] = [],
) => {
  const { id, followers, followed, password, email, delete_at, ...rest } =
    user;
  const isOwner = id === requestId;

  return {
    id: translator.fromUUID(id),
    email: isOwner ? email : undefined,
    isBlocked: blocked.includes(id),
    follow: followers.some((u: any) => u.id_follower == requestId),
    followers: followers.length,
    followed: followed?.[0]?.count || 0,
    ...rest,
  };
};

export const processAlert = (notify: Alert) => {
  const { actor, post, ...rest } = notify;
  const { id: actorId, ...userRest } = actor;

  return {
    user: {
      id: translator.fromUUID(actorId),
      ...userRest,
    },
    post: post
      ? {
          ...post,
          id: translator.fromUUID(post.id!),
        }
      : undefined,
    ...rest,
  };
};

export const processParty = (party: any, userId: string) => {
  const { id, party_members, last_author } = party;

  const currentMember = party_members.find(
    (member: any) => member.data.id === userId,
  );

  return {
    id: translator.fromUUID(id),
    last_message: {
      content: party.last_message_content,
      created_at: party.last_message_at,
      user: last_author
        ? {
            id: translator.fromUUID(last_author.id),
            name: last_author.name,
          }
        : null,
    },
    members: party_members
      .map((member: any) => {
        if (member.data.id === userId) return;

        return {
          id: translator.fromUUID(member.data.id),
          name: member.nickname || member.data.name,
          pfp: member.data.pfp,
        };
      })
      .filter((member: any) => member),
    me: currentMember
      ? {
          id: translator.fromUUID(currentMember.data.id),
          last_read_at: currentMember.last_read_at,
        }
      : null,
  };
};

export const processMessage = (message: any) => {
  const { id, user, user_id, ...rest } = message;

  return {
    id: translator.fromUUID(id),
    user_id: translator.fromUUID(user_id),
    user: {
      id: translator.fromUUID(user.id),
      name: user.name,
      pfp: user.pfp,
    },
    ...rest,
  };
};

export const getImages = (user: ExpiredUser) => {
  const contents = user.posts.map((post) => {
    const content = post.content;
    return Array.isArray(content) ? content[0] : content;
  });

  return contents
    .map((content) => {
      if (content?.type === "image") return content.data.url;
      if (content?.type === "clip") return content.data.image;
      return null;
    })
    .filter((name): name is string => !!name);
};
