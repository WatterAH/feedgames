import React from "react";
import Imagep from "./contents/Image";
import MatchPost from "./contents/Match";
import Art from "./contents/Art";
import Clip from "./contents/Clip";
import Poll from "./contents/Poll";
import Music from "./contents/Music";
import { PostInterface } from "@/interfaces/Post";
import { POSTS_IMAGES_URL } from "@/constants/server";

interface Props {
  post: PostInterface;
  showText?: boolean;
}

const Content: React.FC<Props> = ({ post, showText = true }) => {
  const { type, data } = post.content;

  return (
    <div className="flex flex-col gap-y-2 w-full">
      {post.text && showText && (
        <p className="text-sm leading-relaxed text-[15px]">{post.text}</p>
      )}
      {type === "image" && data && <Imagep publicUrl={data.url} />}
      {type === "valorant" && data && <MatchPost stats={data} />}
      {type === "pixelart" && data && <Art {...data} />}
      {type === "clip" && data && (
        <Clip {...data} image={data.image && POSTS_IMAGES_URL + data.image} />
      )}
      {type === "music" && data && <Music {...data} />}
      {type === "poll" && data && <Poll postId={post.id} data={data} />}
    </div>
  );
};

export default Content;
