import React from "react";
import { PollDraft } from "@/interfaces/Poll";
import { pollDays } from "@/constants/polls";

const PollPreview: React.FC<PollDraft> = ({ options, days }) => {
  return (
    <div className="flex flex-col gap-y-2 w-full pt-3 text-(--text)">
      <p className="pb-1 text-xs text-(--placeholder)">
        Encuesta · {pollDays[days]}
      </p>
      {options.map((option) => (
        <p
          key={option}
          className="px-4 py-3 rounded-xl border border-(--border) text-sm wrap-anywhere"
        >
          {option}
        </p>
      ))}
    </div>
  );
};

export default PollPreview;
