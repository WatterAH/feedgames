import React from "react";
import Option from "./Option";
import Step from "./Step";
import Toolbar from "./Toolbar";
import Button from "@/components/ui/MyButton";
import { Share, SquarePlus } from "lucide-react";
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

const Guide: React.FC<Props> = ({ open, setOpen }) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="bg-(--foreground) text-(--text) p-5 max-h-[90dvh] overflow-y-auto"
      >
        <DialogTitle className="text-center text-xl font-extrabold">
          Lleva Feedgames en tu inicio
        </DialogTitle>
        <ol className="flex flex-col gap-y-5 min-w-0">
          <Step
            text="1. En Safari, toca el botón junto a la dirección"
            hint="¿Ya ves Compartir en la barra? Salta al paso 3."
          >
            <Toolbar />
          </Step>
          <Step text="2. Toca Compartir" hint="Está en el menú que se abre.">
            <Option Icon={Share} label="Compartir" />
          </Step>
          <Step
            text="3. Elige Agregar a Inicio"
            hint="Baja un poco. Si no aparece, toca Ver más."
          >
            <Option Icon={SquarePlus} label="Agregar a Inicio" />
          </Step>
        </ol>
        <DialogDescription className="text-center text-sm text-(--placeholder)">
          Después, abre Feedgames desde tu inicio y activa las notificaciones.
        </DialogDescription>
        <Button onClick={() => setOpen(false)}>Entendido</Button>
      </DialogContent>
    </Dialog>
  );
};

export default Guide;
