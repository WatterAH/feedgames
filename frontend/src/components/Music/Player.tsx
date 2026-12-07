import React, { useEffect, useImperativeHandle, useRef } from "react";
import { YouTubePlayer } from "@/interfaces/YouTube";
import { getApi } from "@/lib/youtube";

export interface PlayerHandle {
  play: () => void;
}

interface Props {
  ref?: React.Ref<PlayerHandle>;
  id: string;
  start: number;
  end: number;
  loop?: boolean;
  paused?: boolean;
  onTime: (time: number, duration: number) => void;
  onEnd?: () => void;
  onError: () => void;
}

const Player: React.FC<Props> = (props) => {
  const { ref, id, start, paused = false } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useImperativeHandle(ref, () => ({
    play: () => playerRef.current?.playVideo(),
  }));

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
      if (!player || propsRef.current.paused) return;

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
            autoplay: propsRef.current.paused ? 0 : 1,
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
              if (!propsRef.current.paused) player!.playVideo();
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
    if (!paused) return;

    playerRef.current?.cueVideoById({ videoId: id, startSeconds: start });
  }, [paused, id, start]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (propsRef.current.paused) return;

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
