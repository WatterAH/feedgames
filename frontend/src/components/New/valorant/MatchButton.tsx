import React from "react";
import Image from "next/image";
import { getThemeColors } from "@/constants/themes";
import { useTheme } from "@/context/ThemeProvider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/Tooltip";

interface Props {
  onOpen: () => void;
  linked: boolean;
}

const MatchButton: React.FC<Props> = ({ onOpen, linked }) => {
  const { theme } = useTheme();
  const rawColor = getThemeColors(theme).placeholder || "#ffffff";
  const iconColor = rawColor.replace("#", "");

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    onOpen();
  };

  return linked ? (
    <button
      onClick={handleClick}
      aria-label="Compartir partida de Valorant"
      className="attachment"
    >
      <Image
        src={`https://img.icons8.com/?size=100&id=GSHWFnD9x56D&format=png&color=${iconColor}`}
        alt="val"
        height={20}
        width={20}
      />
    </button>
  ) : (
    <Tooltip>
      <TooltipTrigger className="attachment">
        <Image
          src={`https://img.icons8.com/?size=100&id=GSHWFnD9x56D&format=png&color=${iconColor}`}
          alt="val"
          height={20}
          width={20}
        />
        <TooltipContent>Vincula tu cuenta de Riot</TooltipContent>
      </TooltipTrigger>
    </Tooltip>
  );
};

export default MatchButton;
