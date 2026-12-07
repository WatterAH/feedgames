import React, { useEffect, useRef } from "react";
import { YouTubePlayer } from "@/interfaces/YouTube";
import { getApi } from "@/lib/youtube";

interface Props {
  id: string;
  start: number;
  end: number;
  loop?: boolean;
  onTime: (time: number, duration: number) => void;
  onEnd?: () => void;
  onError: () => void;
}

const Player: React.FC<Props> = (props) => {
  const { id, start } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    let closed = false;
    let timer: NodeJS.Timeout;
    let player: YouTubePlayer | undefined;

    const handleEnd = () => {
      const { loop, start, onEnd } = propsRef.current;
      if (!loop) return onEnd?.();

      player?.seekTo(start, true);
      player?.playVideo();
    };

    const handleTick = () => {
      if (!player) return;

      const time = player.getCurrentTime();
      propsRef.current.onTime(time, player.getDuration());
      if (time >= propsRef.current.end) handleEnd();
    };

    const create = async () => {
      try {
        const { Player, PlayerState } = await getApi();
        if (closed || !containerRef.current) return;

        const element = document.createElement("div");
        containerRef.current.append(element);

        player = new Player(element, {
          width: "100%",
          height: "100%",
          host: "https://www.youtube-nocookie.com",
          videoId: id,
          playerVars: {
            autoplay: 1,
            start: propsRef.current.start,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            rel: 0,
          },
          events: {
            onReady: () => {
              if (closed) return;

              playerRef.current = player!;
              timer = setInterval(handleTick, 200);
            },
            onStateChange: ({ data }) => {
              if (data === PlayerState.ENDED) handleEnd();
            },
            onError: () => propsRef.current.onError(),
          },
        });
      } catch (_error) {
        if (!closed) propsRef.current.onError();
      }
    };

    create();

    return () => {
      closed = true;
      clearInterval(timer);
      playerRef.current = null;
      player?.destroy();
    };
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      playerRef.current?.seekTo(start, true);
      playerRef.current?.playVideo();
    }, 300);

    return () => clearTimeout(timer);
  }, [start]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-75 h-full mx-auto bg-black"
    />
  );
};

export default Player;
