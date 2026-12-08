import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { isTab } from "@/constants/tabs";

export const ScrollRestoration = () => {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (!isTab(pathname)) return;

    const key = `scroll-${pathname}`;

    const saveScrollPosition = () => {
      if (window.location.pathname !== pathname) return;

      sessionStorage.setItem(key, window.scrollY.toString());
    };

    window.scrollTo({
      top: Number(sessionStorage.getItem(key)),
      behavior: "instant",
    });

    window.addEventListener("scroll", saveScrollPosition);

    return () => {
      window.removeEventListener("scroll", saveScrollPosition);
    };
  }, [pathname]);

  return null;
};
