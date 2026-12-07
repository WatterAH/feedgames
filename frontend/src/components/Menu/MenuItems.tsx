import React from "react";
import Item from "./Item";
import { useUser } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { clearNewNotification } from "@/store/activity";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { BProgress } from "@bprogress/core";
import {
  BellRing,
  House,
  MessageCircle,
  Search,
  SquarePen,
  User,
} from "lucide-react";
import { defaultUser } from "@/interfaces/User";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { cn } from "@/lib/utils";

const paths = ["/home", "/search", "", "/party", "/alerts", "/me"];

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
  const router = useRouter();
  const current = paths.findIndex((path) => path && pathname.includes(path));

  function profile() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantMe");
    } else {
      BProgress.start();
      return router.push("/me");
    }
  }

  function notify() {
    if (user.id === defaultUser.id) {
      return triggerAlert("cantNotify");
    } else {
      BProgress.start();
      dispatch(clearNewNotification());
      return router.push("/alerts");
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
      BProgress.start();
      return router.push("/party");
    }
  }

  return (
    <ul className="relative flex flex-row justify-between md:flex-col items-center md:py-16 gap-y-5">
      <div
        aria-hidden
        style={{ transform: `translateX(${current * 100}%)` }}
        className={cn(
          "absolute inset-y-0 left-0 w-1/6 rounded-full bg-(--text)/10 transition-all duration-300 ease-out md:hidden",
          current === -1 && "opacity-0",
        )}
      />
      <Item href="/home" currentPath={pathname} Icon={House} />
      <Item href="/search" currentPath={pathname} Icon={Search} />
      <Item href="" currentPath={pathname} Icon={SquarePen} onClick={create} />
      <Item
        href="/party"
        currentPath={pathname}
        Icon={MessageCircle}
        onClick={inbox}
        showBadge={newMessage}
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
