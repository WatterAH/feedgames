import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  image: string;
  video: string;
}

const Theme: React.FC<Props> = ({ image, video }) => {
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);

  const handleLoad = () => setLoaded(true);
  const handlePlaying = () => setPlaying(true);

  return (
    <div className="relative h-full overflow-hidden md:rounded-t-3xl">
      <Image
        fill
        priority
        src={image}
        alt=""
        sizes="(max-width: 672px) 100vw, 672px"
        onLoad={handleLoad}
        className={cn(
          "object-cover blur-[1px] transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
      <video
        autoPlay
        loop
        muted
        playsInline
        onPlaying={handlePlaying}
        className={cn(
          "absolute inset-0 h-full w-full blur-[1px] object-cover transition-opacity duration-500",
          playing ? "opacity-100" : "opacity-0",
        )}
      >
        <source
          src={video}
          type="video/mp4"
          media="(prefers-reduced-motion: no-preference)"
        />
      </video>
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/10" />
    </div>
  );
};

export default Theme;
