import React from "react";
import { clock } from "@/lib/date";

interface Props {
  start: number;
  end: number;
  time: number;
}

const Progress: React.FC<Props> = ({ start, end, time }) => {
  const current = Math.min(Math.max(time, start), end);
  const percentage = ((current - start) / (end - start)) * 100;

  return (
    <div className="flex items-center gap-x-2 text-xs text-(--placeholder) tabular-nums">
      <span>{clock(current)}</span>
      <div className="flex-1 h-1 rounded-full overflow-hidden bg-(--text)/15">
        <div
          style={{ width: `${percentage}%` }}
          className="h-full rounded-full bg-(--text)"
        />
      </div>
      <span>{clock(end)}</span>
    </div>
  );
};

export default Progress;
