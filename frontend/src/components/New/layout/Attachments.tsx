import React from "react";
import ImageInput from "../image/ImageInput";
import Canvas from "../pixels/Canvas";
import ClipInput from "../clip/ClipInput";
import MusicInput from "../music/MusicInput";
import PollInput from "../poll/PollInput";
import MatchInput from "../valorant/MatchInput";
import { ContentObject } from "@/interfaces/Post";

interface Props {
  setContent: (content: ContentObject) => void;
}

const Attachments: React.FC<Props> = ({ setContent }) => {
  return (
    <div className="flex gap-x-3">
      <ImageInput setContent={setContent} />
      <Canvas setContent={setContent} />
      <ClipInput setContent={setContent} />
      <MusicInput setContent={setContent} />
      <PollInput setContent={setContent} />
      <MatchInput setContent={setContent} />
    </div>
  );
};

export default Attachments;
