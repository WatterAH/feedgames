import React from "react";
import Header from "./Header";
import Content from "./Content";
import Link from "next/link";
import Actions from "./Actions";
import ProfilePicture from "../Profile/ProfilePicture";
import { BProgress } from "@bprogress/core";
import { PostInterface } from "@/interfaces/Post";
import { useRouter } from "next/navigation";
import { cn, stopPropagation } from "@/lib/utils";

interface Props {
  data: PostInterface;
  threaded?: boolean;
}

const Post: React.FC<Props> = ({ data, threaded }) => {
  const { id, user, user_id } = data;
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    if (target.role == "menuitem") return;
    if (target.id == "dialog-overlay") return;
    BProgress.start();

    router.push(`/p/${id}`);
  };

  return (
    <article
      onClick={handleClick}
      className={cn(
        "flex text-(--text) gap-3 px-4 sm:px-5 cursor-pointer",
        threaded ? "pt-4 pb-1" : "py-5 border-b border-(--border)",
      )}
    >
      <div className="flex flex-col items-center shrink-0 mt-1">
        <Link href={`/u/${user_id}`} className="h-10" onClick={stopPropagation}>
          <ProfilePicture userId={user_id} h={40} w={40} src={user.pfp} />
        </Link>
        {threaded && (
          <div className="w-0.5 h-full bg-(--border) mt-2 rounded-full" />
        )}
      </div>

      <div className="flex flex-col w-full gap-y-2">
        <Header data={data} />
        <Content post={data} />
        <Actions data={data} />
      </div>
    </article>
  );
};

export default Post;
