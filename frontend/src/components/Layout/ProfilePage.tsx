"use client";

import React, { useState } from "react";
import Title from "@/components/Layout/Title";
import Card from "@/components/Layout/Card";
import Error from "@/components/Layout/Error";
import ProfileHeader from "@/components/Profile/ProfileHeader";
import Sections from "@/components/Profile/Sections";
import Filtered from "@/components/Profile/Filtered";
import { User } from "@/interfaces/User";
import { ProfileFilter } from "@/interfaces/Post";

interface Props extends User {
  error?: boolean;
}

const ProfilePage: React.FC<Props> = ({ error, ...data }) => {
  const [section, setSection] = useState<ProfileFilter>("posts");

  return (
    <>
      <Title title={data.username} />
      <Card />
      <div className="w-full max-w-2xl pb-28 md:pb-14 md:mt-[10vh] lg:pb-0 z-10">
        {error ? (
          <Error />
        ) : (
          <>
            <ProfileHeader data={data} />
            <Sections current={section} onChange={setSection} />
            <Filtered key={section} profileId={data.id} filter={section} />
          </>
        )}
      </div>
    </>
  );
};

export default ProfilePage;
