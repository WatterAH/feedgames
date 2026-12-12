import { cn } from "@/lib/utils";
import { Ellipsis } from "lucide-react";

interface LoaderProps {
  h: string;
  w: string;
  className?: string;
}

const Loader = ({ h, w, className }: LoaderProps) => {
  return <div className={cn("skeleton rounded-full", h, w, className)} />;
};

export const NotifyLoader = () => {
  return (
    <div className="flex w-full border-b border-(--border) p-4 items-center justify-between">
      <div className="flex items-center gap-x-3 w-full">
        <Loader h="h-10" w="w-11" />
        <section className="flex flex-col gap-y-2 w-full">
          <Loader h="h-1" w="w-16" />
          <Loader h="h-2" w="w-1/2" />
        </section>
      </div>
      <div>
        <Ellipsis className="text-(--placeholder)" />
      </div>
    </div>
  );
};

type PostShape = "text" | "image" | "music" | "poll";

const shapes: PostShape[] = ["text", "image", "music", "text", "poll"];

const TextLines = ({ widths }: { widths: string[] }) => {
  return (
    <div className="flex flex-col gap-y-2">
      {widths.map((width, index) => (
        <Loader key={index} h="h-2.5" w={width} />
      ))}
    </div>
  );
};

const PostBody = ({ shape }: { shape: PostShape }) => {
  if (shape === "text") return <TextLines widths={["w-11/12", "w-3/4"]} />;

  if (shape === "image") {
    return (
      <>
        <TextLines widths={["w-2/3"]} />
        <Loader h="h-64 sm:h-80" w="w-full" className="rounded-md" />
      </>
    );
  }

  if (shape === "music") {
    return (
      <>
        <TextLines widths={["w-1/2"]} />
        <div className="flex items-center gap-x-3 p-2 rounded-xl border border-(--border)">
          <Loader h="h-12" w="w-12" className="rounded-lg shrink-0" />
          <div className="flex flex-col gap-y-2 w-full">
            <Loader h="h-2.5" w="w-2/3" />
            <Loader h="h-2" w="w-1/3" />
          </div>
          <Loader h="h-9" w="w-9" className="shrink-0" />
        </div>
      </>
    );
  }

  return (
    <>
      <TextLines widths={["w-3/5"]} />
      <div className="flex flex-col gap-y-2">
        <Loader h="h-9" w="w-full" className="rounded-xl" />
        <Loader h="h-9" w="w-full" className="rounded-xl" />
        <Loader h="h-9" w="w-full" className="rounded-xl" />
      </div>
    </>
  );
};

export const PostLoader = ({ shape = "text" }: { shape?: PostShape }) => {
  return (
    <div className="flex gap-3 px-4 py-3 sm:px-5 border-b border-(--border)">
      <div className="flex flex-col items-center shrink-0 mt-1">
        <Loader h="h-10" w="w-10" className="shrink-0" />
        <div className="w-0.5 h-full bg-(--border) mt-2 rounded-full" />
      </div>

      <div className="flex flex-col w-full gap-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-x-2 mt-1">
            <Loader h="h-3" w="w-24" />
            <Loader h="h-2" w="w-10" />
          </div>
          <Ellipsis size={20} className="text-(--loader) mr-2" />
        </div>

        <PostBody shape={shape} />

        <div className="flex items-center justify-between mt-1">
          <div className="flex gap-x-4">
            <Loader h="h-5" w="w-9" />
            <Loader h="h-5" w="w-9" />
          </div>
          <Loader h="h-5" w="w-9" />
        </div>
      </div>
    </div>
  );
};

export const PostsLoader = ({ count }: { count: number }) => {
  return (
    <div className="flex flex-col">
      {Array.from({ length: count }).map((_, index) => (
        <PostLoader key={index} shape={shapes[index % shapes.length]} />
      ))}
    </div>
  );
};

export const NotifysLoader = ({ count }: { count: number }) => {
  return (
    <div className="flex flex-col transition-opacity duration-500 opacity-100">
      {Array.from({ length: count }).map((_, index) => (
        <NotifyLoader key={index} />
      ))}
    </div>
  );
};

const PartyLoader = () => {
  return (
    <div className="flex items-center justify-between w-full py-3 px-5">
      <div className="flex items-center gap-3">
        <Loader h="h-10" w="w-10" />
        <div className="flex flex-col gap-3">
          <Loader h="h-2" w="w-48" />
          <Loader h="h-2" w="w-1/2" />
        </div>
      </div>
      <div className="flex flex-col w-full justify-between items-end">
        <Ellipsis className="text-(--placeholder)" />
        <Loader h="h-1" w="w-1/4" />
      </div>
    </div>
  );
};

export const PartiesLoader = () => {
  return (
    <div className="flex flex-col transition-opacity duration-500 opacity-100">
      {Array.from({ length: 6 }).map((_, index) => (
        <PartyLoader key={index} />
      ))}
    </div>
  );
};

const MatchLoader = () => {
  return (
    <div className="flex flex-col border border-(--border) rounded-lg shadow-sm max-w-xs w-full mx-auto">
      <div className="flex items-center gap-x-3 h-16 px-3 rounded-t-lg bg-(--hover)">
        <Loader h="h-10" w="w-10" />
        <div className="flex flex-col gap-y-2">
          <Loader h="h-2" w="w-16" />
          <Loader h="h-2" w="w-32" />
        </div>
      </div>
      <div className="flex items-center justify-between h-8 px-3">
        <Loader h="h-2" w="w-12" />
        <Loader h="h-2" w="w-12" />
        <Loader h="h-2" w="w-12" />
        <Loader h="h-5" w="w-5" />
      </div>
    </div>
  );
};

export const MatchesLoader = ({ count }: { count: number }) => {
  return (
    <div className="flex flex-col gap-y-2">
      {Array.from({ length: count }).map((_, index) => (
        <MatchLoader key={index} />
      ))}
    </div>
  );
};

export const ProfileLoader = () => {
  return (
    <div className="flex flex-col">
      <PostsLoader count={6} />
    </div>
  );
};
