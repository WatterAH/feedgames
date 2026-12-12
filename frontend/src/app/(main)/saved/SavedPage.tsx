"use client";

import Card from "@/components/Layout/Card";
import Error from "@/components/Layout/Error";
import PostContainer from "@/components/Layout/PostContainer";
import Title from "@/components/Layout/Title";
import { usePosts } from "@/hooks/usePosts";
import { PostsLoader } from "@/components/Layout/Loaders";
import { Bookmark } from "lucide-react";
import { useUser } from "@/context/AuthContext";

const SavedPage = () => {
  const { user } = useUser();
  const { posts, loading, error, hasMore, getPosts } = usePosts(
    user.id,
    "saved",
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
          icon: Bookmark,
          title: "Nada guardado",
          text: "Guarda posts para volver a verlos cuando quieras.",
        }}
      />
    );
  };

  return (
    <>
      <Title title="Guardado" />
      <Card />
      <div className="w-full max-w-2xl pt-14 pb-28 md:pt-0 md:pb-14 md:mt-[11vh] lg:pb-0 z-10">
        {renderContent()}
      </div>
    </>
  );
};

export default SavedPage;
