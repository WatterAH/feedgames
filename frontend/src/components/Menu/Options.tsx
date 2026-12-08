import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  AlignLeft,
  BellOff,
  BellRing,
  Bookmark,
  Download,
  Heart,
  LogIn,
  LogOut,
  Palette,
} from "lucide-react";
import Link from "next/link";
import { useUser } from "@/context/AuthContext";
import { defaultUser } from "@/interfaces/User";
import { usePush } from "@/context/PushContext";
import { useInstall } from "@/context/InstallContext";
import { cn } from "@/lib/utils";
import { unsubscribe } from "@/lib/push";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";

interface Props {
  appearanceCallback(): void;
}

const Options: React.FC<Props> = ({ appearanceCallback }) => {
  const { user, logout } = useUser();
  const { supported, enabled, enable, disable } = usePush();
  const { installable, install } = useInstall();
  const isLoggedIn = user.id !== defaultUser.id;
  const router = useRouter();
  const [_c, _s, removeCookie] = useCookies();

  async function exitHadler() {
    await unsubscribe();

    removeCookie("token", { path: "/" });
    logout();
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex w-full justify-center gap-x-1.5 rounded-full p-2 text-threads hover:bg-(--hover) transition-all duration-300 cursor-pointer active:scale-90 focus:outline-hidden focus:ring-0 focus-visible:outline-none">
        <AlignLeft className="size-6 text-(--text) md:size-8 md:text-(--placeholder)" />
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuGroup>
          {isLoggedIn && (
            <Link href="/liked">
              <DropdownMenuItem>
                Me gusta
                <Heart />
              </DropdownMenuItem>
            </Link>
          )}
          {isLoggedIn && (
            <Link href="/saved">
              <DropdownMenuItem>
                Guardado
                <Bookmark />
              </DropdownMenuItem>
            </Link>
          )}
        </DropdownMenuGroup>
        {isLoggedIn && <DropdownMenuSeparator />}
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={appearanceCallback}>
            Apariencia
            <Palette />
          </DropdownMenuItem>
          {isLoggedIn && supported && (
            <DropdownMenuItem onClick={enabled ? disable : enable}>
              {enabled ? "Quitar notificaciones" : "Activar notificaciones"}
              {enabled ? <BellOff /> : <BellRing />}
            </DropdownMenuItem>
          )}
          {installable && (
            <DropdownMenuItem onClick={install}>
              Instalar app
              <Download />
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={exitHadler}
            className={cn(isLoggedIn && "text-red-400")}
          >
            {isLoggedIn ? "Cerrar sesión" : "Iniciar sesión"}
            {isLoggedIn ? <LogOut /> : <LogIn />}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Options;
