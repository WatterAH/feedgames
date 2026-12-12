"use client";

import Card from "@/components/Layout/Card";
import Error from "@/components/Layout/Error";
import PostContainer from "@/components/Layout/PostContainer";
import Title from "@/components/Layout/Title";
import { usePosts } from "@/hooks/usePosts";
import { PostsLoader } from "@/components/Layout/Loaders";
import { Heart } from "lucide-react";
import { useUser } from "@/context/AuthContext";

const LikedPage = () => {
  const { user } = useUser();
  const { posts, loading, error, hasMore, getPosts } = usePosts(
    user.id,
    "liked",
  );

  const renderContent = () => {
    if (loading) return <PostsLoader count={8} />;
    if (error) return <Error />;
    return (
      <PostContainer
        posts={posts}
        hasMore={hasMore}
        getPost={getPosts}
        empty={{
          icon: Heart,
          title: "Aún no le das like a nada",
          text: "Los posts que te gusten van a aparecer aquí.",
        }}
      />
    );
  };

  return (
    <>
      <Title title="Me gusta" />
      <Card />
      <div className="w-full max-w-2xl pt-14 pb-28 md:pt-0 md:pb-14 md:mt-[11vh] lg:pb-0 z-10">
        {renderContent()}
      </div>
    </>
  );
};

export default LikedPage;
