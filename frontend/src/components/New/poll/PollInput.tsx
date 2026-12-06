import React, { useState } from "react";
import AutoHeight from "@/components/ui/AutoHeight";
import Input from "@/components/ui/Input";
import { toast } from "sonner";
import { ChartBarBig, Check, Plus, X } from "lucide-react";
import { ContentObject } from "@/interfaces/Post";
import { PollDays } from "@/interfaces/Poll";
import { pollDays } from "@/constants/polls";
import { cn } from "@/lib/utils";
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

const durations: PollDays[] = [1, 3, 7];

const PollInput: React.FC<Props> = ({ setContent }) => {
  const [open, setOpen] = useState(false);
  const [texts, setTexts] = useState(["", ""]);
  const [days, setDays] = useState<PollDays>(1);

  const handleOpenFocus = (e: Event) => {
    e.preventDefault();

    const dialog = e.currentTarget as HTMLElement;
    dialog.querySelector("input")?.focus();
  };

  const handleChange = (index: number, value: string) =>
    setTexts((prev) => prev.map((text, i) => (i === index ? value : text)));

  const handleAdd = () => setTexts((prev) => [...prev, ""]);

  const handleRemove = (index: number) =>
    setTexts((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const options = texts.map((text) => text.trim()).filter((text) => text);
    if (options.length < 2) return toast.error("Escribe al menos 2 opciones");

    const unique = new Set(options.map((option) => option.toLowerCase()));
    if (unique.size < options.length) {
      return toast.error("Tienes opciones repetidas");
    }

    setContent({ type: "poll", data: { options, days } });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger aria-label="Agregar encuesta" className="cursor-pointer">
        <ChartBarBig className="text-(--placeholder) h-5" />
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
              <DialogTitle>Arma tu encuesta</DialogTitle>
              <button
                type="submit"
                aria-label="Agregar"
                className="rounded-full hover:bg-(--hover) p-2 transition-all duration-500"
              >
                <Check />
              </button>
            </div>
          </DialogHeader>
          <AutoHeight>
            <div className="flex flex-col gap-y-2 p-5">
              {texts.map((text, i) => (
                <div
                  key={i}
                  className="flex items-center gap-x-1 animate-in fade-in-0 duration-500"
                >
                  <Input
                    value={text}
                    onChange={(e) => handleChange(i, e.target.value)}
                    autoFocus={i > 1}
                    maxLength={40}
                    aria-label={`Opción ${i + 1}`}
                    placeholder={`Opción ${i + 1}`}
                  />
                  {texts.length > 2 && (
                    <button
                      type="button"
                      aria-label={`Quitar opción ${i + 1}`}
                      onClick={() => handleRemove(i)}
                      className="rounded-full hover:bg-(--hover) p-2 text-(--placeholder) transition-all duration-500"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              {texts.length < 4 && (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex items-center gap-x-2 self-start px-3 py-2 rounded-2xl hover:bg-(--hover) text-sm text-(--text) active:scale-90 transition-all duration-500"
                >
                  <Plus size={18} />
                  Agregar opción
                </button>
              )}
              <div className="flex items-center gap-x-2 pt-2">
                <p className="px-3 text-xs text-(--placeholder)">Dura</p>
                {durations.map((duration) => (
                  <button
                    key={duration}
                    type="button"
                    aria-pressed={days === duration}
                    onClick={() => setDays(duration)}
                    className={cn(
                      "flex-1 py-2 rounded-2xl border border-(--border) text-sm text-(--placeholder) active:scale-90 transition-transform duration-200",
                      days === duration && "border-(--text) text-(--text)",
                    )}
                  >
                    {pollDays[duration]}
                  </button>
                ))}
              </div>
              <p className="px-3 pt-1 text-xs text-(--placeholder)">
                La pregunta es el texto de tu post.
              </p>
            </div>
          </AutoHeight>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PollInput;
