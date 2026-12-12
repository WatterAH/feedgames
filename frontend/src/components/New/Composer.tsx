import React, { useState } from "react";
import TextArea from "./TextArea";
import Preview from "./layout/Preview";
import Attachments from "./layout/Attachments";
import AutoHeight from "@/components/ui/AutoHeight";
import ProfilePicture from "@/components/Profile/ProfilePicture";
import { User } from "@/interfaces/User";
import { ContentObject } from "@/interfaces/Post";
import { prompts } from "@/constants/prompts";
import { cn } from "@/lib/utils";

interface Props {
  title: React.ReactNode;
  user: User;
  text: string;
  setText: (text: string) => void;
  content: ContentObject;
  setContent: (content: ContentObject) => void;
  onCancel(): void;
  onSubmit(): void;
}

const Composer: React.FC<Props> = ({
  title,
  user,
  text,
  setText,
  content,
  setContent,
  onCancel,
  onSubmit,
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

  return (
    <div onKeyDown={handleKeyDown} className="flex flex-col text-(--text)">
      <header className="flex items-center justify-between px-4 py-3 border-b border-(--border)">
        <button
          onClick={onCancel}
          className="w-20 text-left text-[15px] transition-all duration-300 active:scale-90"
        >
          Cancelar
        </button>
        {title}
        <span className="w-20" />
      </header>

      <div className="max-h-[60dvh] overflow-y-auto px-4 pt-4">
        <AutoHeight>
          <div className="flex gap-x-3 pb-2">
            <div className="flex flex-col items-center shrink-0">
              <ProfilePicture userId={user.id} src={user.pfp} w={40} h={40} />
              <div className="w-0.5 flex-1 min-h-6 mt-2 rounded-full bg-(--border)" />
            </div>

            <div className="flex flex-col w-full min-w-0 gap-y-1">
              <p className="font-semibold text-[15px]">{user.username}</p>
              <TextArea
                text={text}
                setText={setText}
                setContent={setContent}
                placeholder={prompt}
                autoFocus
              />
              <Preview content={content} setContent={setContent} />
              <Attachments setContent={setContent} />
            </div>
          </div>
        </AutoHeight>
      </div>

      <footer className="flex items-center justify-between gap-x-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p className="text-xs text-(--placeholder)">
          Cualquiera puede responder
        </p>
        <button
          onClick={onSubmit}
          disabled={!canPost}
          className={cn(
            "h-9 px-5 rounded-full text-sm font-semibold transition-all duration-300",
            "bg-(--text) text-(--foreground) active:scale-90",
            "disabled:opacity-30 disabled:active:scale-100",
          )}
        >
          Publicar
        </button>
      </footer>
    </div>
  );
};

export default Composer;
