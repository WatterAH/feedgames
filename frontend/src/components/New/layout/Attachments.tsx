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
  const inputs = [
    <ImageInput key="image" setContent={setContent} />,
    <Canvas key="pixels" setContent={setContent} />,
    <ClipInput key="clip" setContent={setContent} />,
    <MusicInput key="music" setContent={setContent} />,
    <PollInput key="poll" setContent={setContent} />,
    <MatchInput key="match" setContent={setContent} />,
  ];

  return (
    <div className="flex -ml-2 mt-1">
      {inputs.map((input, index) => (
        <span
          key={input.key}
          style={{ animationDelay: `${150 + index * 50}ms` }}
          className="animate-in fade-in zoom-in-50 fill-mode-backwards duration-300 ease-bubble"
        >
          {input}
        </span>
      ))}
    </div>
  );
};

export default Attachments;
