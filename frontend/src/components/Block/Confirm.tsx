import React from "react";
import { useBlock } from "@/hooks/useBlock";
import { stopPropagation } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface Props {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  userId: string;
  username: string;
}

const Confirm: React.FC<Props> = ({ open, setOpen, userId, username }) => {
  const { block } = useBlock();

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    setOpen(false);
    block(userId, username);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        onClick={stopPropagation}
        showCloseButton={false}
        className="p-5 text-(--text)"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            ¿Bloquear a @{username}?
          </DialogTitle>
          <DialogDescription className="text-(--placeholder)">
            Ya no vas a ver lo que publica, y ninguno de los dos va a poder
            seguir, dar like, responder ni invitar a una party al otro. Además,
            se dejan de seguir mutuamente y eso no se recupera al desbloquear.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <button
            onClick={() => setOpen(false)}
            className="w-full p-2 h-10 rounded-xl font-semibold border border-(--border) transition-all duration-300 active:scale-90"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="w-full p-2 h-10 rounded-xl font-semibold bg-red-500 text-white transition-all duration-300 active:scale-90"
          >
            Bloquear
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default Confirm;
