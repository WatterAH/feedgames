import { ReportReason } from "@/interfaces/Report";

interface ReasonOption {
  value: ReportReason;
  label: string;
  details: string;
}

export const reasons: ReasonOption[] = [
  {
    value: "spam",
    label: "Spam",
    details: "Publicidad, enlaces raros o lo mismo repetido una y otra vez.",
  },
  {
    value: "harassment",
    label: "Acoso u odio",
    details: "Insultos, amenazas o ataques contra alguien.",
  },
  {
    value: "nsfw",
    label: "Contenido inapropiado",
    details: "Desnudos, violencia explícita o algo que no debería verse aquí.",
  },
  {
    value: "other",
    label: "Otra cosa",
    details: "No encaja en lo anterior, pero algo no está bien.",
  },
];
