import { useState } from "react";

// Local state that starts over when the value it comes from changes.
export const useSynced = <T>(value: T) => {
  const [synced, setSynced] = useState(value);
  const [prev, setPrev] = useState(value);

  if (value !== prev) {
    setPrev(value);
    setSynced(value);
  }

  return [synced, setSynced] as const;
};
