import React from "react";
import Music from "@/components/Post/contents/Music";
import { Music as MusicProps } from "@/interfaces/Music";

const MusicPreview: React.FC<MusicProps> = (music) => {
  return (
    <div className="flex flex-col gap-y-3 w-full pt-3">
      <p className="pb-1 text-xs text-(--placeholder)">
        Música · {music.end - music.start} segundos
      </p>
      <Music {...music} />
    </div>
  );
};

export default MusicPreview;
