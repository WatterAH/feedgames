import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import clipRouter from "@/routes/clip";
import { toast } from "sonner";
import { Check, Clapperboard, X } from "lucide-react";
import { ContentObject } from "@/interfaces/Post";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Props {
  setContent: (content: ContentObject) => void;
}

const ClipInput: React.FC<Props> = ({ setContent }) => {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpenFocus = (e: Event) => {
    e.preventDefault();

    const dialog = e.currentTarget as HTMLElement;
    dialog.querySelector("input")?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const url = link.trim();
    if (!url || loading) return;

    setLoading(true);
    try {
      const clip = await clipRouter.find(url);
      setContent({ type: "clip", data: { ...clip, url } });
      setLink("");
      setOpen(false);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger aria-label="Agregar clip" className="cursor-pointer">
        <Clapperboard className="text-(--placeholder) h-5" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={handleOpenFocus}
        className="sm:max-w-md"
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader className="border-b p-2">
            <div className="flex w-full text-(--text) items-center justify-between">
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setOpen(false)}
                className="rounded-full hover:bg-(--hover) p-2 transition-all duration-500"
              >
                <X />
              </button>
              <DialogTitle>Comparte un clip</DialogTitle>
              <button
                type="submit"
                aria-label="Agregar"
                disabled={loading}
                className="rounded-full hover:bg-(--hover) p-2 transition-all duration-500"
              >
                {loading ? <Loader size="small" color="dark" /> : <Check />}
              </button>
            </div>
          </DialogHeader>
          <div className="flex flex-col gap-y-2 p-5">
            <Input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              inputMode="url"
              aria-label="Enlace del clip"
              placeholder="Pega aquí el enlace"
            />
            <p className="px-3 text-xs text-(--placeholder)">
              Funciona con Medal, Twitch y YouTube.
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ClipInput;
