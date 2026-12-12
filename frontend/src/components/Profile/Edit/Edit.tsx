import React, { useState } from "react";
import Sheet from "@/components/Layout/Sheet";
import SheetHeader from "@/components/Layout/SheetHeader";
import Field from "./Field";
import Avatar from "./Avatar";
import Themes from "./Themes";
import { toast } from "sonner";
import { handleImageChange } from "@/lib/utils";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { useSynced } from "@/hooks/useSynced";
import { updateUser } from "@/store/userSlice";
import { defaultUser } from "@/interfaces/User";

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Edit: React.FC<Props> = ({ open, setOpen }) => {
  const data =
    useSelector((state: RootState) => state.user.user) || defaultUser;
  const src = data.pfp ? process.env.NEXT_PUBLIC_IMAGES + data.pfp : null;

  const [picture, setPicture] = useSynced(src);
  const [name, setName] = useSynced(data.name);
  const [image, setImage] = useState<File | null>(null);
  const [bio, setBio] = useSynced(data.bio ?? "");
  const [theme, setTheme] = useSynced(data.theme);
  const [username, setUsername] = useSynced(data.username);

  const dispatch: AppDispatch = useDispatch();

  const handleSubmit = () => {
    if (!username.trim()) return toast.error("Tu usuario no puede ir vacío");

    setOpen(false);
    dispatch(updateUser(data.id, { name, username, bio, theme }, image));
  };

  const handleImage = (file: File, readerResult?: string) => {
    setImage(file);
    if (readerResult) setPicture(readerResult);
  };

  return (
    <Sheet open={open} setOpen={setOpen} title="Editar perfil">
      <div className="flex flex-col min-w-0 min-h-0 h-full text-(--text)">
        <SheetHeader title="Editar perfil" onCancel={() => setOpen(false)}>
          <button
            onClick={handleSubmit}
            className="h-9 px-5 rounded-full text-sm font-semibold bg-(--text) text-(--foreground) active:scale-90 transition-all duration-300"
          >
            Listo
          </button>
        </SheetHeader>

        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          <div className="flex flex-col rounded-2xl border border-(--border) divide-y divide-(--border) [&>*]:p-4">
            <div className="flex items-center gap-x-4">
              <Field label="Nombre" value={name} onChange={setName} />
              <Avatar
                picture={picture}
                onChange={(e) => handleImageChange(e, handleImage)}
              />
            </div>
            <Field
              label="Usuario"
              value={username}
              onChange={setUsername}
              prefix="@"
            />
            <Field
              label="Bio"
              value={bio}
              onChange={setBio}
              maxLength={150}
              multiline
            />
            <div className="overflow-hidden">
              <Themes current={theme} onChange={setTheme} />
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
};

export default Edit;
