import React, { useEffect, useState } from "react";
import Composer from "./Composer";
import { toast } from "sonner";
import { useUser } from "@/context/AuthContext";
import postRouter from "@/routes/post";
import { ContentObject } from "@/interfaces/Post";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { addPost } from "@/store/feedSlice";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "../ui/drawer";
import { Plus } from "lucide-react";
import { fetchUser } from "@/store/userSlice";
import { useMediaQuery } from "@/hooks/useMediaQuery";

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
  const isDesktop = useMediaQuery("(min-width: 768px)");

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

  const titleClass = "text-[15px] font-bold text-(--text)";

  const composer = (title: React.ReactNode) =>
    user?.id && (
      <Composer
        title={title}
        user={user}
        text={text}
        setText={setText}
        content={content}
        setContent={setContent}
        onCancel={() => setOpen(false)}
        onSubmit={handleSubmit}
      />
    );

  if (!isDesktop) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="bg-(--foreground) border-(--border) data-[vaul-drawer-direction=bottom]:max-h-[94dvh]">
          {composer(
            <DrawerTitle className={titleClass}>Nuevo post</DrawerTitle>,
          )}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Nuevo post"
        className="fixed p-5 bg-(--foreground) border border-(--border) shadow-md rounded-md bottom-16 right-3 lg:right-10 hidden lg:flex justify-center items-center outline-none active:scale-90 transition-all cursor-pointer"
      >
        <Plus size={36} className="text-(--text)" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-xl p-0 gap-0 overflow-hidden"
        >
          {composer(
            <DialogTitle className={titleClass}>Nuevo post</DialogTitle>,
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Create;
