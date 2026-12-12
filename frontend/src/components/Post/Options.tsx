import React, { useState } from "react";
import Report from "../Report/Report";
import Confirm from "../Block/Confirm";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Ban, Ellipsis, Flag, Pencil, Share, Trash2 } from "lucide-react";
import { share, stopPropagation } from "@/lib/utils";
import { useUser } from "@/context/AuthContext";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { defaultUser } from "@/interfaces/User";
import { AppDispatch } from "@/store/store";
import { useDispatch } from "react-redux";
import { removePost } from "@/store/feedSlice";

interface Props {
  userId: string;
  username: string;
  postId: string;
  editCallback(): void;
}

const Options: React.FC<Props> = ({
  userId,
  username,
  postId,
  editCallback,
}) => {
  const { user } = useUser();
  const { triggerAlert } = useAuthReminder();
  const dispatch: AppDispatch = useDispatch();
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const sameUser = user.id === userId;

  const handleRemove = () => dispatch(removePost(postId));

  const handleReport = () => {
    if (user.id === defaultUser.id) return triggerAlert("cantReport");

    setReporting(true);
  };

  const handleBlock = () => {
    if (user.id === defaultUser.id) return triggerAlert("cantBlock");

    setBlocking(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          onClick={stopPropagation}
          className="inline-flex w-full justify-center gap-x-1.5 rounded-full p-2 text-threads hover:bg-(--hover) transition-all duration-300 cursor-pointer active:scale-90 focus:outline-hidden focus:ring-0 focus-visible:outline-none"
        >
          <Ellipsis size={20} className="text-(--placeholder)" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={stopPropagation}>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => share("p", postId)}>
              Compartir
              <Share />
            </DropdownMenuItem>
            {sameUser && (
              <DropdownMenuItem onClick={editCallback}>
                Editar
                <Pencil />
              </DropdownMenuItem>
            )}
            {sameUser && (
              <DropdownMenuItem className="text-red-400" onClick={handleRemove}>
                Eliminar
                <Trash2 />
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>

          {!sameUser && (
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleReport}>
                Reportar
                <Flag />
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-400" onClick={handleBlock}>
                Bloquear a @{username}
                <Ban />
              </DropdownMenuItem>
            </DropdownMenuGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Report open={reporting} setOpen={setReporting} target={{ postId }} />
      <Confirm
        open={blocking}
        setOpen={setBlocking}
        userId={userId}
        username={username}
      />
    </>
  );
};

export default Options;
