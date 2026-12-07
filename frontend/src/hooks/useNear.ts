import { RefObject, useEffect, useState } from "react";

export const useNear = (ref: RefObject<HTMLElement | null>) => {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "100px" },
    );
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref]);

  return near;
};
