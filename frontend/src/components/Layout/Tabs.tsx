import React, { Activity, useState } from "react";
import HomePage from "@/app/(main)/home/HomePage";
import SearchPage from "@/app/(main)/search/SearchPage";
import AlertPage from "@/app/(main)/alerts/AlertPage";
import MyPage from "@/app/(main)/me/MyPage";
import InboxPage from "./InboxPage";
import Boundary from "./Boundary";
import { usePathname } from "next/navigation";
import { isTab, Tab, tabTitles } from "@/constants/tabs";

const screens: Record<Tab, React.FC> = {
  "/home": HomePage,
  "/search": SearchPage,
  "/party": InboxPage,
  "/alerts": AlertPage,
  "/me": MyPage,
};

const Tabs = () => {
  const pathname = usePathname();
  const [opened, setOpened] = useState<Tab[]>([]);

  if (isTab(pathname) && !opened.includes(pathname)) {
    setOpened([...opened, pathname]);
  }

  return (
    <>
      {isTab(pathname) && <title key={pathname}>{tabTitles[pathname]}</title>}
      {opened.map((path) => {
        const Screen = screens[path];

        return (
          <Activity key={path} mode={path === pathname ? "visible" : "hidden"}>
            <Boundary>
              <Screen />
            </Boundary>
          </Activity>
        );
      })}
    </>
  );
};

export default Tabs;
