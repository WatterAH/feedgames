import React from "react";
import ImagePreview from "../image/ImagePreview";
import MusicPreview from "../music/MusicPreview";
import PollPreview from "../poll/PollPreview";
import MatchPost from "@/components/Post/contents/Match";
import { X } from "lucide-react";
import Art from "@/components/Post/contents/Art";
import Clip from "@/components/Post/contents/Clip";
import { ContentObject } from "@/interfaces/Post";

interface Props {
  content: ContentObject;
  setContent: (content: ContentObject) => void;
}

const Preview: React.FC<Props> = ({ content, setContent }) => {
  const cases = (content: ContentObject) => {
    if (content == null) return;
    if (content.type == "image") return <ImagePreview image={content.data} />;
    if (content.type == "valorant") return <MatchPost stats={content.data} />;
    if (content.type == "pixelart") return <Art {...content.data} />;
    if (content.type === "clip") return <Clip {...content.data} />;
    if (content.type === "music") return <MusicPreview {...content.data} />;
    if (content.type === "poll") return <PollPreview {...content.data} />;
  };

  return (
    <div className={`p-1 max-h-full object-cover pr-5 ${content && "mb-3"}`}>
      {content && (
        <div
          key={content.type}
          className="relative animate-in fade-in-0 duration-500"
        >
          <div
            className="absolute z-30 rounded-full bg-gray-100 right-2 top-2 hover:cursor-pointer p-1"
            onClick={() => setContent(null)}
          >
            <X className="text-threads" />
          </div>
          {cases(content)}
        </div>
      )}
    </div>
  );
};

export default Preview;
