import React from "react";
import Image from "next/image";
import copy from "clipboard-copy";
import { toast } from "sonner";

interface Props {
  gameName: string;
  tagLine: string;
}

const icon =
  "https://img.icons8.com/?size=100&id=GSHWFnD9x56D&format=png&color=ffffff";

const Riot: React.FC<Props> = ({ gameName, tagLine }) => {
  const riotId = `${gameName}#${tagLine}`;

  const handleCopy = async () => {
    await copy(riotId);
    toast.success("Riot ID copiado");
  };

  return (
    <button
      onClick={handleCopy}
      aria-label={`Copiar Riot ID ${riotId}`}
      className="flex items-center gap-x-1.5 h-6 px-2 rounded-full bg-[#ff4655] text-white text-xs font-semibold [text-shadow:none] active:scale-90 transition-all duration-300"
    >
      <Image src={icon} alt="" width={12} height={12} />
      {gameName}
      <span className="opacity-70">#{tagLine}</span>
    </button>
  );
};

export default Riot;
