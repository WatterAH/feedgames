import React from "react";
import Image from "next/image";
import { Song } from "@/interfaces/Music";
import { getCover } from "@/lib/youtube";

interface Props {
  songs: Song[];
  onSelect: (song: Song) => void;
}

const SongList: React.FC<Props> = ({ songs, onSelect }) => {
  if (songs.length === 0) {
    return (
      <p className="px-3 text-sm text-(--placeholder)">
        No encontramos nada. Prueba con el artista o pega el enlace.
      </p>
    );
  }

  return (
    <ul className="flex flex-col max-h-[45vh] overflow-y-auto">
      {songs.map((song) => (
        <li key={song.id}>
          <button
            type="button"
            onClick={() => onSelect(song)}
            className="flex items-center gap-x-3 w-full p-2 rounded-xl text-left text-(--text) hover:bg-(--hover) transition-all duration-200"
          >
            <span className="relative shrink-0 size-12 rounded-lg overflow-hidden bg-black">
              <Image
                src={getCover(song.id)}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                {song.title}
              </span>
              <span className="block truncate text-xs text-(--placeholder)">
                {song.artist}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default SongList;
