import React from "react";
import Button from "@/components/ui/MyButton";
import { BellRing, Share, SquarePlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const steps = [
  { Icon: Share, text: "Toca Compartir. Si no lo ves, búscalo en el menú •••" },
  { Icon: SquarePlus, text: "Elige Agregar a inicio" },
  {
    Icon: BellRing,
    text: "Abre Feedgames desde tu inicio y activa las notificaciones",
  },
];

const InstallGuide: React.FC<Props> = ({ open, setOpen }) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="bg-(--foreground) text-(--text) p-6"
      >
        <DialogTitle className="text-center text-2xl font-extrabold">
          Lleva Feedgames en tu inicio
        </DialogTitle>
        <DialogDescription className="text-center text-sm text-(--placeholder)">
          Son tres pasos y no ocupa casi nada.
        </DialogDescription>
        <ol className="flex flex-col gap-y-4 py-2">
          {steps.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-x-4 text-sm">
              <span className="flex items-center justify-center shrink-0 size-10 rounded-xl bg-(--text)/10">
                <Icon size={20} />
              </span>
              {text}
            </li>
          ))}
        </ol>
        <Button onClick={() => setOpen(false)}>Entendido</Button>
      </DialogContent>
    </Dialog>
  );
};

export default InstallGuide;
