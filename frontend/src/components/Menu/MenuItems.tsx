import React from "react";
import Item from "./Item";
import { useUser } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import { clearNewNotification } from "@/store/activity";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import {
  BellRing,
  House,
  MessageCircle,
  Plus,
  Search,
  User,
} from "lucide-react";
import { defaultUser } from "@/interfaces/User";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { Tab } from "@/constants/tabs";
import { cn } from "@/lib/utils";

const paths = ["/home", "/search", "", "/alerts", "/me"];

interface Props {
  handleOpen: () => void;
}

const MenuItems: React.FC<Props> = ({ handleOpen }) => {
  const { user } = useUser();
  const { triggerAlert } = useAuthReminder();
  const pathname = usePathname();
  const newAlert = useSelector((state: RootState) => state.activity.newAlert);
  const newMessage = useSelector((state: RootState) => state.inbox.hasUnread);
  const dispatch: AppDispatch = useDispatch();
  const current = paths.findIndex((path) => path && pathname.includes(path));

  function openTab(path: Tab) {
    if (pathname === path) return;

    window.history.pushState(null, "", path);
  }

  function profile() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantMe");
    } else {
      return openTab("/me");
    }
  }

  function notify() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantNotify");
    } else {
      dispatch(clearNewNotification());
      return openTab("/alerts");
    }
  }

  function create() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantCreate");
    } else {
      handleOpen();
    }
  }

  function inbox() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantInbox");
    } else {
      return openTab("/party");
    }
  }

  return (
    <ul className="relative flex flex-row justify-between md:flex-col items-center md:py-16 gap-y-5">
      <div
        aria-hidden
        style={{ transform: `translateX(${current * 100}%)` }}
        className={cn(
          "absolute inset-y-0 left-0 w-1/5 rounded-full bg-(--text)/10 transition-all duration-300 ease-out md:hidden",
          current === -1 && "opacity-0",
        )}
      />
      <Item
        href="/home"
        currentPath={pathname}
        Icon={House}
        onClick={() => openTab("/home")}
      />
      <Item
        href="/search"
        currentPath={pathname}
        Icon={Search}
        onClick={() => openTab("/search")}
      />
      <Item
        href=""
        currentPath={pathname}
        Icon={Plus}
        onClick={create}
        boxed
      />
      <Item
        href="/party"
        currentPath={pathname}
        Icon={MessageCircle}
        onClick={inbox}
        showBadge={newMessage}
        desktopOnly
      />
      <Item
        href="/alerts"
        currentPath={pathname}
        Icon={BellRing}
        onClick={notify}
        showBadge={newAlert}
      />
      <Item href="/me" currentPath={pathname} Icon={User} onClick={profile} />
    </ul>
  );
};

export default MenuItems;
