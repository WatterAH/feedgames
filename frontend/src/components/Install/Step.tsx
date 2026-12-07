import React from "react";

interface Props {
  text: string;
  hint: string;
  children: React.ReactNode;
}

const Step: React.FC<Props> = ({ text, hint, children }) => {
  return (
    <li className="flex flex-col gap-y-2">
      <div>
        <p className="text-sm font-semibold">{text}</p>
        <p className="text-xs text-(--placeholder)">{hint}</p>
      </div>
      <div aria-hidden>{children}</div>
    </li>
  );
};

export default Step;
