import React from "react";
import Post from "./Post";
import { PostInterface } from "@/interfaces/Post";

interface Props {
  data: PostInterface;
}

const Thread: React.FC<Props> = ({ data }) => {
  const { parent } = data;

  return (
    <div>
      {parent ? (
        <Post data={parent} threaded />
      ) : (
        <p className="px-4 sm:px-5 pt-3 text-sm text-(--placeholder)">
          Este post ya no está disponible
        </p>
      )}
      <Post data={data} />
    </div>
  );
};

export default Thread;
