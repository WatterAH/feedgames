import React, { useState } from "react";
import TextArea from "./TextArea";
import Preview from "./layout/Preview";
import Attachments from "./layout/Attachments";
import Content from "@/components/Post/Content";
import AutoHeight from "@/components/ui/AutoHeight";
import ProfilePicture from "@/components/Profile/ProfilePicture";
import { User } from "@/interfaces/User";
import { ContentObject, PostInterface } from "@/interfaces/Post";
import { prompts } from "@/constants/prompts";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  user: User;
  text: string;
  setText: (text: string) => void;
  content: ContentObject;
  setContent: (content: ContentObject) => void;
  onCancel(): void;
  onSubmit(): void;
  parent?: PostInterface;
  placeholder?: string;
}

const Thread = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn("w-0.5 flex-1 mt-2 rounded-full bg-(--border)", className)}
    />
  );
};

const Composer: React.FC<Props> = ({
  title,
  user,
  text,
  setText,
  content,
  setContent,
  onCancel,
  onSubmit,
  parent,
  placeholder,
}) => {
  const [prompt] = useState(
    () => prompts[Math.floor(Math.random() * prompts.length)],
  );
  const canPost = !!text.trim() || !!content;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isShortcut = e.key === "Enter" && (e.metaKey || e.ctrlKey);
    if (!isShortcut) return;

    e.preventDefault();
    onSubmit();
  };

  const publish = (className: string) => (
    <button
      onClick={onSubmit}
      disabled={!canPost}
      className={cn(
        "h-9 px-5 rounded-full text-sm font-semibold transition-all duration-300",
        "bg-(--text) text-(--foreground) active:scale-90",
        "disabled:opacity-30 disabled:active:scale-100",
        className,
      )}
    >
      Publicar
    </button>
  );

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex flex-col min-h-0 h-full text-(--text)"
    >
      <header className="flex items-center justify-between gap-x-2 px-4 py-3 border-b border-(--border)">
        <button
          onClick={onCancel}
          className="w-24 text-left text-[15px] transition-all duration-300 active:scale-90"
        >
          Cancelar
        </button>
        <h2 className="text-[15px] font-bold truncate">{title}</h2>
        <div className="flex justify-end w-24">{publish("md:hidden")}</div>
      </header>

      <div className="flex-1 min-h-0 md:max-h-[60dvh] overflow-y-auto px-4 pt-4">
        <AutoHeight>
          {parent && (
            <div className="flex gap-x-3">
              <div className="flex flex-col items-center shrink-0">
                <ProfilePicture
                  userId={parent.user.id}
                  src={parent.user.pfp}
                  w={40}
                  h={40}
                />
                <Thread className="mb-2" />
              </div>
              <div className="flex flex-col w-full min-w-0 gap-y-1 pb-5">
                <p className="font-semibold text-[15px]">
                  {parent.user.username}
                </p>
                <Content post={parent} />
              </div>
            </div>
          )}

          <div className="flex gap-x-3 pb-2">
            <div className="flex flex-col items-center shrink-0">
              <ProfilePicture userId={user.id} src={user.pfp} w={40} h={40} />
            </div>

            <div className="flex flex-col w-full min-w-0 gap-y-1">
              <p className="font-semibold text-[15px]">{user.username}</p>
              <TextArea
                text={text}
                setText={setText}
                setContent={setContent}
                placeholder={placeholder ?? prompt}
                autoFocus
              />
              <Preview content={content} setContent={setContent} />
              <Attachments setContent={setContent} />
            </div>
          </div>
        </AutoHeight>
      </div>

      <footer className="hidden md:flex items-center justify-between gap-x-3 px-4 py-3">
        <p className="text-xs text-(--placeholder)">
          Cualquiera puede responder
        </p>
        {publish("")}
      </footer>
    </div>
  );
};

export default Composer;
