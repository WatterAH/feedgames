import React, { useEffect, useId, useState } from "react";
import Image from "next/image";
import Player from "@/components/Music/Player";
import Progress from "@/components/Music/Progress";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { playMusic, stopMusic } from "@/store/musicSlice";
import { Music, MusicSeconds } from "@/interfaces/Music";
import { clock } from "@/lib/date";
import { getCover } from "@/lib/youtube";
import { cn } from "@/lib/utils";

interface Props {
  music: Music;
  onChange: (music: Music) => void;
  onError: () => void;
}

const lengths: MusicSeconds[] = [15, 30];

const Trimmer: React.FC<Props> = ({ music, onChange, onError }) => {
  const { id, title, artist, start, end } = music;
  const trimmerId = useId();
  const dispatch: AppDispatch = useDispatch();
  const [time, setTime] = useState(start);
  const [duration, setDuration] = useState(0);
  const seconds = end - start;
  const lastStart = Math.max(Math.floor(duration) - seconds, 0);

  useEffect(() => {
    dispatch(playMusic(trimmerId));

    return () => {
      dispatch(stopMusic(trimmerId));
    };
  }, [trimmerId, dispatch]);

  const handleTime = (time: number, duration: number) => {
    setTime(time);
    setDuration(duration);
  };

  const handleStart = (start: number) =>
    onChange({ ...music, start, end: start + seconds });

  const handleLength = (length: MusicSeconds) => {
    const last = Math.max(Math.floor(duration) - length, 0);
    const newStart = duration ? Math.min(start, last) : start;
    onChange({ ...music, start: newStart, end: newStart + length });
  };

  return (
    <div className="flex flex-col gap-y-4 text-(--text)">
      <div className="relative h-50 rounded-xl overflow-hidden">
        <Image
          src={getCover(id)}
          alt=""
          fill
          unoptimized
          className="object-cover scale-125 blur-xl brightness-75"
        />
        <Player
          id={id}
          start={start}
          end={end}
          loop
          onTime={handleTime}
          onError={onError}
        />
      </div>
      <div>
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="truncate text-xs text-(--placeholder)">{artist}</p>
        <Progress start={start} end={end} time={time} />
      </div>
      <label className="flex flex-col gap-y-2 text-xs text-(--placeholder)">
        Empieza en {clock(start)}
        <input
          type="range"
          min={0}
          max={lastStart}
          value={start}
          disabled={lastStart === 0}
          onChange={(e) => handleStart(Number(e.target.value))}
          className="w-full h-6 accent-(--text) cursor-pointer"
        />
      </label>
      <div className="flex items-center gap-x-2">
        <p className="pr-3 text-xs text-(--placeholder)">Dura</p>
        {lengths.map((length) => (
          <button
            key={length}
            type="button"
            aria-pressed={seconds === length}
            onClick={() => handleLength(length)}
            className={cn(
              "flex-1 py-2 rounded-2xl border border-(--border) text-sm text-(--placeholder) active:scale-90 transition-transform duration-200",
              seconds === length && "border-(--text) text-(--text)",
            )}
          >
            {length} segundos
          </button>
        ))}
      </div>
    </div>
  );
};

export default Trimmer;
