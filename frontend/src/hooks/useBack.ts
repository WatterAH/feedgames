import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// history.length also counts pages from other sites, so the path is kept here.
export const useBack = () => {
  const pathname = usePathname();
  const visited = useRef<string[]>([]);

  useEffect(() => {
    if (visited.current.at(-2) === pathname) {
      visited.current.pop();
      return;
    }

    visited.current.push(pathname);
  }, [pathname]);

  return () => {
    if (visited.current.length > 1) return window.history.back();

    visited.current = [];
    window.history.replaceState(null, "", "/home");
  };
};
