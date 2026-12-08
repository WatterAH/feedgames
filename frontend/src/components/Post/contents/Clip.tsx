import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { Clip as ClipProps } from "@/interfaces/Clip";
import { clipProviders } from "@/constants/clips";
import { getPlayerUrl } from "@/lib/clips";
import { stopPropagation } from "@/lib/utils";

const Clip: React.FC<ClipProps> = ({ provider, id, image }) => {
  const [playing, setPlaying] = useState(false);
  const name = clipProviders[provider];

  // A hidden tab keeps its DOM, so the player has to be removed by hand.
  useEffect(() => {
    return () => setPlaying(false);
  }, []);

  const handlePlay = () => setPlaying(true);

  return (
    <div
      onClick={stopPropagation}
      className="relative w-full aspect-video rounded-xl overflow-hidden shadow-sm bg-black"
    >
      {playing ? (
        <iframe
          src={getPlayerUrl(provider, id)}
          title={`Clip de ${name}`}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      ) : (
        <button
          type="button"
          onClick={handlePlay}
          aria-label={`Reproducir clip de ${name}`}
          className="group relative flex items-center justify-center w-full h-full cursor-pointer"
        >
          {image && (
            <Image
              src={image}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          )}
          <span className="relative rounded-full bg-black/60 p-4 text-white transition-all duration-500 group-hover:scale-110 group-active:scale-90">
            <Play className="fill-current" />
          </span>
          <span className="absolute left-3 bottom-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
            {name}
          </span>
        </button>
      )}
    </div>
  );
};

export default Clip;
