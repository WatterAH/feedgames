import React from "react";
import PostContainer from "@/components/Layout/PostContainer";
import Error from "@/components/Layout/Error";
import { PostsLoader } from "@/components/Layout/Loaders";
import { ProfileFilter } from "@/interfaces/Post";
import { usePosts } from "@/hooks/usePosts";
import { useUser } from "@/context/AuthContext";

interface Props {
  profileId: string;
  filter: ProfileFilter;
}

const empties: Record<ProfileFilter, string> = {
  posts: "Parece que no hay posts...",
  replies: "Todavía no ha respondido nada",
  clip: "Todavía no hay clips por aquí",
};

const Filtered: React.FC<Props> = ({ profileId, filter }) => {
  const { user } = useUser();
  const posts = usePosts(profileId, "user", user.id, filter);

  if (posts.loading) return <PostsLoader count={4} />;
  if (posts.error && posts.posts.length === 0) return <Error />;

  return (
    <PostContainer
      posts={posts.posts}
      getPost={posts.getPosts}
      hasMore={posts.hasMore}
      empty={empties[filter]}
    />
  );
};

export default Filtered;
