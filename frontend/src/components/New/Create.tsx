import React, { useEffect, useState } from "react";
import Composer from "./Composer";
import { toast } from "sonner";
import { useUser } from "@/context/AuthContext";
import postRouter from "@/routes/post";
import { ContentObject } from "@/interfaces/Post";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { addPost } from "@/store/feedSlice";
import Sheet from "@/components/Layout/Sheet";
import { Plus } from "lucide-react";
import { fetchUser } from "@/store/userSlice";

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Create: React.FC<Props> = ({ open, setOpen }) => {
  const { user: userSession } = useUser();
  const { user } = useSelector((state: RootState) => state.user);
  const [text, setText] = useState("");
  const [content, setContent] = useState<ContentObject>(null);
  const dispatch: AppDispatch = useDispatch();

  useEffect(() => {
    if (!user) dispatch(fetchUser(userSession.id));
  }, [dispatch]);

  const handleSubmit = () => {
    if (!user?.id) return;

    if (!text.trim() && !content) {
      return toast.error(
        "Tu post necesita un poco de vida. ¿Texto o imagen, tal vez?",
      );
    }

    if (content?.type === "poll" && !text.trim()) {
      return toast.error("Escribe la pregunta de tu encuesta");
    }

    setOpen(false);
    toast.promise(postRouter.create(user.id, text, content), {
      loading: "Publicando...",
      success: (data) => {
        setText("");
        setContent(null);
        dispatch(addPost(data));
        return "Publicado con éxito";
      },
      error: (err) => err.message,
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Nuevo post"
        className="fixed p-5 bg-(--foreground) border border-(--border) shadow-md rounded-md bottom-16 right-3 lg:right-10 hidden lg:flex justify-center items-center outline-none active:scale-90 transition-all cursor-pointer"
      >
        <Plus size={36} className="text-(--text)" />
      </button>
      <Sheet open={open} setOpen={setOpen} title="Nuevo post">
        {user?.id && (
          <Composer
            title="Nuevo post"
            user={user}
            text={text}
            setText={setText}
            content={content}
            setContent={setContent}
            onCancel={() => setOpen(false)}
            onSubmit={handleSubmit}
          />
        )}
      </Sheet>
    </>
  );
};

export default Create;
