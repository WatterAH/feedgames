import React, { useState } from "react";
import Input from "../ui/Input";
import userRouter from "@/routes/profile";
import { toast } from "sonner";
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
  onDeleted(): void;
}

const Delete: React.FC<Props> = ({ open, setOpen, onDeleted }) => {
  const [password, setPassword] = useState("");

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setPassword("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!password) return;

    toast.promise(userRouter.deactivate(password), {
      loading: "Programando la eliminación...",
      success: ({ deleteAt }) => {
        handleOpenChange(false);
        onDeleted();

        const date = new Date(deleteAt).toLocaleDateString("es-MX", {
          day: "numeric",
          month: "long",
        });
        return `Tu cuenta se elimina el ${date}. Si cambias de opinión, solo inicia sesión antes`;
      },
      error: (err) => err.message,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false} className="p-5 text-(--text)">
        <form onSubmit={handleSubmit} className="flex flex-col gap-y-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              ¿Eliminar tu cuenta?
            </DialogTitle>
            <DialogDescription className="text-(--placeholder)">
              Tu perfil y tus posts dejan de verse desde ya. Tienes 30 días para
              arrepentirte: si inicias sesión antes, todo vuelve como estaba.
              Después se borra para siempre, junto con tus posts, mensajes y las
              respuestas que recibiste.
            </DialogDescription>
          </DialogHeader>

          <Input
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña para confirmar"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <DialogFooter>
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="w-full p-2 h-10 rounded-xl font-semibold border border-(--border) transition-all duration-300 active:scale-90"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!password}
              className="w-full p-2 h-10 rounded-xl font-semibold bg-red-500 text-white transition-all duration-300 active:scale-90 disabled:opacity-40 disabled:active:scale-100"
            >
              Eliminar cuenta
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default Delete;
