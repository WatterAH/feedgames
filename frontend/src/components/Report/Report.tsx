import React, { useState } from "react";
import Reason from "./Reason";
import interactionRouter from "@/routes/interactions";
import { reasons } from "@/constants/reports";
import { Report as ReportTarget, ReportReason } from "@/interfaces/Report";
import { stopPropagation } from "@/lib/utils";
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
  target: Omit<ReportTarget, "reason">;
}

const Report: React.FC<Props> = ({ open, setOpen, target }) => {
  const [reason, setReason] = useState<ReportReason | null>(null);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setReason(null);
  };

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (!reason) return;

    toast.promise(interactionRouter.report({ ...target, reason }), {
      loading: "Enviando reporte...",
      success: () => {
        handleOpenChange(false);
        return "Gracias por avisar, lo vamos a revisar";
      },
      error: (err) => err.message,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent onClick={stopPropagation} className="p-5 text-(--text)">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            ¿Por qué lo reportas?
          </DialogTitle>
          <DialogDescription className="text-(--placeholder)">
            Tu reporte es anónimo: la otra persona no se va a enterar.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-y-2">
          {reasons.map((option) => (
            <Reason
              key={option.value}
              label={option.label}
              details={option.details}
              selected={reason === option.value}
              onSelect={() => setReason(option.value)}
            />
          ))}
        </div>

        <DialogFooter>
          <button
            onClick={handleSubmit}
            disabled={!reason}
            className="w-full p-2 h-10 rounded-xl font-semibold bg-(--text) text-(--foreground) transition-all duration-300 active:scale-90 disabled:opacity-40 disabled:active:scale-100"
          >
            Enviar reporte
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default Report;
