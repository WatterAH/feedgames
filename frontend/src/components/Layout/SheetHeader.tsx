import React, { PropsWithChildren } from "react";

interface Props extends PropsWithChildren {
  title: string;
  onCancel(): void;
}

const SheetHeader: React.FC<Props> = ({ title, onCancel, children }) => {
  return (
    <header className="flex items-center justify-between gap-x-2 px-4 py-3 border-b border-(--border)">
      <button
        onClick={onCancel}
        className="w-24 text-left text-[15px] transition-all duration-300 active:scale-90"
      >
        Cancelar
      </button>
      <h2 className="text-[15px] font-bold truncate">{title}</h2>
      <div className="flex justify-end w-24">{children}</div>
    </header>
  );
};

export default SheetHeader;
