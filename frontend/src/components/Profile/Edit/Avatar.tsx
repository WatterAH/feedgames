import React, { useId } from "react";
import Image from "next/image";
import DefaultPicture from "../DefaultPicture";
import { Camera } from "lucide-react";

interface Props {
  picture: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Avatar: React.FC<Props> = ({ picture, onChange }) => {
  const id = useId();

  return (
    <label
      htmlFor={id}
      aria-label="Cambiar foto"
      className="relative shrink-0 size-16 cursor-pointer active:scale-90 transition-all duration-300"
    >
      <span className="block relative size-16 rounded-full overflow-hidden bg-(--loader)">
        {picture ? (
          <Image
            src={picture}
            alt=""
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <DefaultPicture />
        )}
      </span>
      <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center size-6 rounded-full bg-(--text) text-(--foreground) border-2 border-(--foreground)">
        <Camera size={12} />
      </span>
      <input
        id={id}
        type="file"
        onChange={onChange}
        accept=".png, .jpeg, .jpg, .gif, .webp"
        className="hidden"
      />
    </label>
  );
};

export default Avatar;
