import React from "react";
import { User } from "@/interfaces/User";
import Badge from "../Layout/Badge";

interface Props {
  data: User;
  nameClass: string;
  usernameClass: string;
}

const Names: React.FC<Props> = ({ data, nameClass, usernameClass }) => {
  const { username, followers, name, bot } = data;

  return (
    <div className="flex flex-col gap-y-1">
      <span className="flex flex-row items-center gap-x-1">
        <h1
          className={`text-2xl lg:text-3xl ${usernameClass} font-inter font-semibold`}
        >
          {username}
        </h1>
        <Badge bot={bot} followers={followers} large />
      </span>
      <p className={`${nameClass}`}>{name}</p>
    </div>
  );
};

export default Names;
