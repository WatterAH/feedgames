import Link from "next/link";
import React from "react";
import { BProgress } from "@bprogress/core";
import { cn } from "@/lib/utils";
import { House } from "lucide-react";
import { useUser } from "@/context/AuthContext";
import { defaultUser } from "@/interfaces/User";
import { useRouter } from "next/navigation";

interface Props {
  href: string;
  Icon: typeof House;
  currentPath: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  showBadge?: boolean;
}

const Item: React.FC<Props> = ({
  href,
  Icon,
  currentPath,
  onClick,
  showBadge,
}) => {
  const { user } = useUser();
  const logged = user.id !== defaultUser.id;
  const blocked = ["/me", "/alerts", "/party", ""].includes(href);
  const isCurrentPage = !!href && currentPath.includes(href);
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isCurrentPage) e.preventDefault();

    if (blocked || !logged) {
      e.preventDefault();
      if (onClick) {
        return onClick(e);
      } else {
        BProgress.start();
        router.push(href);
      }
    }
  };

  return (
    <Link
      className="relative flex-1 md:flex-none"
      href={logged || !blocked ? href : ""}
      onClick={handleClick}
    >
      <li className="flex justify-center items-center h-12 md:h-auto md:px-4 md:py-2 rounded-2xl transition-all duration-500 ease-out lg:hover:bg-(--hover) active:scale-75">
        <Icon
          className={cn(
            "duration-500 h-6 w-6 lg:h-8 lg:w-8",
            isCurrentPage ? "text-(--text)" : "text-(--menu-icon)",
          )}
        />
      </li>
      {showBadge && (
        <div className="absolute z-20 right-3.5 top-2.5 size-2.5 md:right-2 md:top-1 md:size-4 bg-red-500 rounded-full" />
      )}
    </Link>
  );
};

export default Item;
