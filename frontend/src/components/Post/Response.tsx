import React, { useState } from "react";
import Sheet from "@/components/Layout/Sheet";
import Composer from "../New/Composer";
import postRouter from "@/routes/post";
import { toast } from "sonner";
import { useUser } from "@/context/AuthContext";
import { ContentObject, PostInterface } from "@/interfaces/Post";

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  data: PostInterface;
  parentId: string;
}

const Response: React.FC<Props> = ({ open, setOpen, data, parentId }) => {
  const { user } = useUser();
  const { username } = data.user;
  const [text, setText] = useState("");
  const [content, setContent] = useState<ContentObject>(null);

  const handleSubmit = () => {
    if (!text.trim() && !content) return;

    if (content?.type === "poll" && !text.trim()) {
      return toast.error("Escribe la pregunta de tu encuesta");
    }

    setOpen(false);
    toast.promise(postRouter.create(user.id, text, content, parentId), {
      loading: "Publicando...",
      success: () => {
        setText("");
        setContent(null);
        return "Publicado";
      },
      error: (err) => err.message,
    });
  };

  return (
    <Sheet open={open} setOpen={setOpen} title={`Responder a ${username}`}>
      <div onClick={(e) => e.stopPropagation()} className="contents">
        <Composer
          title="Responder"
          user={user}
          text={text}
          setText={setText}
          content={content}
          setContent={setContent}
          onCancel={() => setOpen(false)}
          onSubmit={handleSubmit}
          parent={data}
          placeholder={`Responde a ${username}`}
        />
      </div>
    </Sheet>
  );
};

export default Response;
