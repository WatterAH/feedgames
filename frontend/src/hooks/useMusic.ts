import { useCallback, useEffect, useRef, useState } from "react";
import musicRouter from "@/routes/music";
import { toast } from "sonner";
import { Song } from "@/interfaces/Music";

export const useSongs = (text: string) => {
  const latest = useRef("");
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [loading, setLoading] = useState(false);

  const term = text.trim();

  const getSongs = useCallback(async () => {
    if (!term || term === latest.current) return;

    latest.current = term;
    setLoading(true);

    try {
      const songs = await musicRouter.search(term);
      if (latest.current !== term) return;

      setSongs(songs);
      setLoading(false);
    } catch (error: any) {
      if (latest.current !== term) return;

      latest.current = "";
      setLoading(false);
      toast.error(error.message, { id: "music" });
    }
  }, [term]);

  useEffect(() => {
    if (!term) {
      latest.current = "";
      setSongs(null);
      setLoading(false);
      return;
    }

    if (term.length < 3) return;

    const timer = setTimeout(getSongs, 500);
    return () => clearTimeout(timer);
  }, [term, getSongs]);

  return { songs, loading, getSongs };
};
