import React, { useEffect, useId, useState } from "react";
import Image from "next/image";
import Player from "@/components/Music/Player";
import Progress from "@/components/Music/Progress";
import { toast } from "sonner";
import { Play, Square } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Music as MusicProps } from "@/interfaces/Music";
import { AppDispatch, RootState } from "@/store/store";
import { playMusic, stopMusic } from "@/store/musicSlice";
import { getCover } from "@/lib/youtube";
import { cn, stopPropagation } from "@/lib/utils";

const Music: React.FC<MusicProps> = ({ id, title, artist, start, end }) => {
  const cardId = useId();
  const dispatch: AppDispatch = useDispatch();
  const playing = useSelector(
    (state: RootState) => state.music.playing === cardId,
  );
  const [time, setTime] = useState(start);

  useEffect(() => {
    if (!playing) return;

    return () => {
      setTime(start);
      dispatch(stopMusic(cardId));
    };
  }, [playing, start, cardId, dispatch]);

  const handlePlay = () => dispatch(playMusic(cardId));

  const handleStop = () => dispatch(stopMusic(cardId));

  const handleError = () => {
    handleStop();
    toast.error("YouTube no nos dejó reproducir esta canción");
  };

  return (
    <div onClick={stopPropagation} className="w-full cursor-default">
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-(--border) text-(--text) transition-all duration-300 ease-out",
          playing ? "h-70" : "h-20",
        )}
      >
        <div
          className={cn(
            "absolute overflow-hidden bg-black transition-all duration-300 ease-out",
            playing
              ? "left-0 top-0 w-full h-50"
              : "left-[11px] top-[11px] w-14 h-14 rounded-lg",
          )}
        >
          <Image
            src={getCover(id)}
            alt=""
            fill
            unoptimized
            className={cn(
              "object-cover transition-all duration-300",
              playing && "scale-125 blur-xl brightness-75",
            )}
          />
          {playing && (
            <div className="absolute inset-0 animate-in fade-in-0 duration-500">
              <Player
                id={id}
                start={start}
                end={end}
                onTime={setTime}
                onEnd={handleStop}
                onError={handleError}
              />
            </div>
          )}
        </div>
        <div
          className={cn(
            "absolute flex items-center gap-x-2 h-14 right-[11px] transition-all duration-300 ease-out",
            playing ? "left-[11px] top-[211px]" : "left-[79px] top-[11px]",
          )}
        >
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm/5 font-semibold">{title}</p>
            <p className="truncate text-xs text-(--placeholder)">
              {artist} · YouTube
            </p>
            <Progress start={start} end={end} time={time} />
          </div>
          <button
            type="button"
            onClick={playing ? handleStop : handlePlay}
            aria-label={playing ? "Detener" : `Reproducir ${title}`}
            className="flex items-center justify-center shrink-0 size-11 rounded-full bg-(--text)/10 active:scale-90 transition-transform duration-200"
          >
            {playing ? (
              <Square size={16} className="fill-current" />
            ) : (
              <Play size={18} className="fill-current" />
            )}
          </button>
        </div>
        {!playing && (
          <div
            aria-hidden
            onClick={handlePlay}
            className="absolute inset-0 cursor-pointer"
          />
        )}
      </div>
    </div>
  );
};

export default Music;
