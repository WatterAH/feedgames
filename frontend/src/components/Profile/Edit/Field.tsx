import React from "react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  multiline?: boolean;
  maxLength?: number;
}

const Field: React.FC<Props> = ({
  label,
  value,
  onChange,
  prefix,
  multiline,
  maxLength,
}) => {
  const inputClass =
    "w-full bg-transparent outline-none text-[15px] placeholder-(--placeholder) resize-none";

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => onChange(e.target.value);

  return (
    <label className="flex flex-col gap-y-1 w-full min-w-0 cursor-text">
      <span className="flex justify-between text-sm font-semibold">
        {label}
        {maxLength && (
          <span className="font-normal text-xs text-(--placeholder)">
            {value.length}/{maxLength}
          </span>
        )}
      </span>
      <span className="flex items-baseline">
        {prefix && <span className="text-(--placeholder)">{prefix}</span>}
        {multiline ? (
          <textarea
            rows={3}
            value={value}
            maxLength={maxLength}
            onChange={handleChange}
            placeholder="Cuéntale al mundo a qué juegas"
            className={inputClass}
          />
        ) : (
          <input
            value={value}
            maxLength={maxLength}
            onChange={handleChange}
            placeholder={label}
            className={cn(inputClass)}
          />
        )}
      </span>
    </label>
  );
};

export default Field;
