import React from "react";
import PostContainer from "@/components/Layout/PostContainer";
import Error from "@/components/Layout/Error";
import { PostsLoader } from "@/components/Layout/Loaders";
import { EmptyState } from "@/components/Layout/Empty";
import { Clapperboard, MessageCircle, PenLine } from "lucide-react";
import { ProfileFilter } from "@/interfaces/Post";
import { usePosts } from "@/hooks/usePosts";
import { useUser } from "@/context/AuthContext";

interface Props {
  profileId: string;
  filter: ProfileFilter;
}

const empties: Record<ProfileFilter, Record<"own" | "other", EmptyState>> = {
  posts: {
    own: {
      icon: PenLine,
      title: "Tu perfil está esperando",
      text: "Publica tu primera jugada y estrénalo.",
    },
    other: {
      icon: PenLine,
      title: "Sin posts todavía",
      text: "Cuando publique algo, va a aparecer aquí.",
    },
  },
  replies: {
    own: {
      icon: MessageCircle,
      title: "Aún no respondes nada",
      text: "Métete a la conversación, nadie muerde.",
    },
    other: {
      icon: MessageCircle,
      title: "Sin respuestas",
      text: "Todavía no se ha metido a ninguna conversación.",
    },
  },
  clip: {
    own: {
      icon: Clapperboard,
      title: "Sin clips todavía",
      text: "Sube ese clip que tienes guardado desde hace meses.",
    },
    other: {
      icon: Clapperboard,
      title: "Sin clips todavía",
      text: "Cuando suba su mejor jugada, la vas a ver aquí.",
    },
  },
};

const Filtered: React.FC<Props> = ({ profileId, filter }) => {
  const { user } = useUser();
  const posts = usePosts(profileId, "user", user.id, filter);
  const owner = profileId === user.id ? "own" : "other";

  if (posts.loading) return <PostsLoader count={4} />;
  if (posts.error && posts.posts.length === 0) return <Error />;

  return (
    <PostContainer
      posts={posts.posts}
      getPost={posts.getPosts}
      hasMore={posts.hasMore}
      empty={empties[filter][owner]}
    />
  );
};

export default Filtered;
