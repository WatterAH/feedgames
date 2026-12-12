import React from "react";
import Follow from "@/components/Profile/Follow";
import ProfilePicture from "@/components/Profile/ProfilePicture";
import { User } from "@/interfaces/User";
import Badge from "../Layout/Badge";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/AuthContext";

interface Props {
  data: User;
}

const Result: React.FC<Props> = ({ data }) => {
  const router = useRouter();
  const { user } = useUser();
  const { id, name, username, pfp, followers, bot } = data;

  const handleClick = () => {
    router.push(`/u/${id}`);
  };

  return (
    <div
      className="flex items-center justify-between w-full border-b border-(--border) py-3 px-5 hover:cursor-pointer"
      onClick={handleClick}
    >
      <div className="flex items-center gap-x-3">
        <ProfilePicture userId={id} h={40} w={40} src={pfp} />
        <div className="">
          <span className="flex items-center gap-x-1">
            <p className="font-semibold text-(--text)">{username}</p>
            <Badge bot={bot} followers={followers} />
          </span>
          <p className="text-(--placeholder) text-sm">{name}</p>
        </div>
      </div>
      <div className="w-28">{user.id !== id && <Follow data={data} />}</div>
    </div>
  );
};

export default Result;
