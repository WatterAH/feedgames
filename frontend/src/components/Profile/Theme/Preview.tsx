import React from "react";
import Image from "next/image";
import { getCover, Theme, themes } from "@/constants/themes";
import { Check } from "lucide-react";

interface Props {
  theme: Theme;
  setOpen: (open: boolean) => void;
  setTheme: (theme: Theme) => void;
  current: Theme;
}

const Preview: React.FC<Props> = ({ theme, setOpen, setTheme, current }) => {
  const { name } = themes[theme];
  const cover = getCover(theme);

  const handleClick = () => {
    setTheme(theme);
    setOpen(false);
  };

  return (
    <div
      onClick={handleClick}
      className="relative shadow-md w-full rounded-b-md flex flex-col hover:cursor-pointer"
    >
      {current === theme && (
        <div className="absolute top-2 right-2 z-20 p-1 bg-white rounded-full">
          <Check className="h-4 w-4 text-threads" />
        </div>
      )}

      <div className="relative border border-(--border) rounded-t-md w-full h-32">
        {cover && (
          <Image
            fill
            src={cover.image}
            alt={name}
            sizes="(max-width: 640px) 100vw, 512px"
            className="object-cover rounded-t-md"
          />
        )}
      </div>
      <div className="border border-(--border) rounded-b-md p-2">
        <p className="text-xs font-montserrat font-medium text-center">
          {name}
        </p>
      </div>
    </div>
  );
};

export default Preview;
