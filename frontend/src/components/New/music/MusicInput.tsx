import React, { useState } from "react";
import SongList from "./SongList";
import Trimmer from "./Trimmer";
import AutoHeight from "@/components/ui/AutoHeight";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import { toast } from "sonner";
import { useSongs } from "@/hooks/useMusic";
import { ArrowLeft, Check, Music4, Search, X } from "lucide-react";
import { ContentObject } from "@/interfaces/Post";
import { Music, Song } from "@/interfaces/Music";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Props {
  setContent: (content: ContentObject) => void;
}

const MusicInput: React.FC<Props> = ({ setContent }) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [music, setMusic] = useState<Music | null>(null);
  const { songs, loading, getSongs } = useSongs(text);

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
    setMusic(null);
  };

  const handleOpenFocus = (e: Event) => {
    e.preventDefault();

    const dialog = e.currentTarget as HTMLElement;
    dialog.querySelector("input")?.focus();
  };

  const handleSelect = (song: Song) => setMusic({ ...song, start: 0, end: 15 });

  const handleError = () => {
    setMusic(null);
    toast.error("Ese video no se puede usar aquí. Prueba con otro");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!music) return getSongs();

    setContent({ type: "music", data: music });
    handleOpenChange(false);
  };

  const displayIcon = () => {
    if (music) return <Check />;
    if (loading) return <Loader size="small" color="dark" />;

    return <Search />;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger aria-label="Agregar música" className="cursor-pointer">
        <Music4 className="text-(--placeholder) h-5" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={handleOpenFocus}
        className="sm:max-w-md"
      >
        <form onSubmit={handleSubmit} className="min-w-0">
          <DialogHeader className="border-b p-2">
            <div className="flex w-full text-(--text) items-center justify-between">
              <button
                type="button"
                aria-label={music ? "Volver" : "Cerrar"}
                onClick={() => (music ? setMusic(null) : setOpen(false))}
                className="rounded-full hover:bg-(--hover) p-2 transition-all duration-500"
              >
                {music ? <ArrowLeft /> : <X />}
              </button>
              <DialogTitle>
                {music ? "Elige tu parte" : "Ponle música"}
              </DialogTitle>
              <button
                type="submit"
                aria-label={music ? "Agregar" : "Buscar"}
                className="rounded-full hover:bg-(--hover) p-2 transition-all duration-500"
              >
                {displayIcon()}
              </button>
            </div>
          </DialogHeader>
          <AutoHeight className="p-5">
            {music ? (
              <Trimmer
                music={music}
                onChange={setMusic}
                onError={handleError}
              />
            ) : (
              <div className="flex flex-col gap-y-3">
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  enterKeyHint="search"
                  aria-label="Canción o enlace de YouTube"
                  placeholder="Busca una canción o pega un enlace"
                />
                {songs && <SongList songs={songs} onSelect={handleSelect} />}
                <p className="px-3 text-xs text-(--placeholder)">
                  Las canciones vienen de YouTube.
                </p>
              </div>
            )}
          </AutoHeight>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MusicInput;
