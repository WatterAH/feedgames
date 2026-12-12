"use client";

import Card from "@/components/Layout/Card";
import Title from "@/components/Layout/Title";
import Error from "@/components/Layout/Error";
import Welcome from "@/components/Layout/Welcome";
import PostContainer from "@/components/Layout/PostContainer";
import { useUser } from "@/context/AuthContext";
import { defaultUser } from "@/interfaces/User";
import { useRiotToken } from "@/hooks/useValorant";
import { PostsLoader } from "@/components/Layout/Loaders";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { fetchPosts } from "@/store/feedSlice";

export default function HomePage() {
  const { user } = useUser();
  const dispatch: AppDispatch = useDispatch();
  const { posts, loading, error, hasMore } = useSelector(
    (state: RootState) => state.feed,
  );

  const isVisitor = user.id === defaultUser.id;

  useRiotToken();

  useEffect(() => {
    if (user?.id && posts.length < 10) {
      dispatch(fetchPosts(user.id, 10));
    }
  }, [dispatch, user?.id, posts.length]);

  const getMorePosts = () => {
    if (hasMore && !loading && user?.id) {
      dispatch(fetchPosts(user.id, 10));
    }
  };

  const renderContent = () => {
    if (error && posts.length === 0) return <Error />;
    if (hasMore && posts.length === 0) return <PostsLoader count={8} />;
    return (
      <PostContainer
        getPost={getMorePosts}
        posts={posts}
        hasMore={hasMore}
        failed={!!error}
      />
    );
  };

  return (
    <>
      <Title title="Feed" />
      <Card />
      <div className="w-full max-w-2xl pt-14 pb-28 md:pt-0 md:pb-14 md:mt-[11vh] lg:pb-0 z-10">
        {isVisitor && <Welcome />}
        {renderContent()}
      </div>
    </>
  );
}
