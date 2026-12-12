"use client";

import { useEffect, useState } from "react";
import Error from "@/components/Layout/Error";
import ProfileHeader from "@/components/Profile/ProfileHeader";
import PostContainer from "@/components/Layout/PostContainer";
import Title from "@/components/Layout/Title";
import Card from "@/components/Layout/Card";
import Sections from "@/components/Profile/Sections";
import Filtered from "@/components/Profile/Filtered";
import { ProfileFilter } from "@/interfaces/Post";
import { useUser } from "@/context/AuthContext";
import { fetchPosts, fetchUser, fetchUserSuccess } from "@/store/userSlice";
import { ProfileLoader } from "@/components/Layout/Loaders";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { defaultUser } from "@/interfaces/User";

const MyPage = () => {
  const { user: userSession } = useUser();
  const { user, posts, errorPosts, hasMore } = useSelector(
    (state: RootState) => state.user,
  );
  const dispatch: AppDispatch = useDispatch();
  const [section, setSection] = useState<ProfileFilter>("posts");

  useEffect(() => {
    if (userSession.id === defaultUser.id) return;

    if (!user) dispatch(fetchUserSuccess({ user: userSession }));
    dispatch(fetchUser(userSession.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, userSession.id]);

  useEffect(() => {
    if (posts.length == 0) {
      dispatch(fetchPosts(userSession.id, 10));
    }
  }, [dispatch, userSession?.id, posts.length]);

  const getMorePosts = () => {
    if (hasMore && userSession?.id) {
      dispatch(fetchPosts(userSession.id, 10));
    }
  };

  const renderContent = () => {
    if (section !== "posts") {
      return (
        <Filtered key={section} profileId={userSession.id} filter={section} />
      );
    }

    if (errorPosts && posts.length === 0) return <Error />;
    if (hasMore && posts.length === 0) return <ProfileLoader />;
    return (
      <PostContainer
        posts={posts}
        getPost={getMorePosts}
        hasMore={hasMore}
        failed={!!errorPosts}
      />
    );
  };

  return (
    <>
      <Title title={user?.username || "Perfil"} />
      <Card />
      <div className="w-full max-w-2xl pb-28 md:pb-14 md:mt-[10vh] lg:pb-0 z-10">
        {user && <ProfileHeader data={user} />}
        <Sections current={section} onChange={setSection} />
        {renderContent()}
      </div>
    </>
  );
};

export default MyPage;
