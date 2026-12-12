import React, { useState } from "react";
import Image from "next/image";
import Report from "../Report/Report";
import Confirm from "../Block/Confirm";
import Delete from "./Delete";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { share } from "@/lib/utils";
import { unsubscribe } from "@/lib/push";
import { toast } from "sonner";
import { BProgress } from "@bprogress/core";
import { useUser } from "@/context/AuthContext";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { useBlock } from "@/hooks/useBlock";
import { defaultUser } from "@/interfaces/User";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";
import { getExpirationDate } from "@/lib/date";
import {
  Ban,
  Flag,
  LogOut,
  Share,
  UserRoundCheck,
  UserRoundCog,
  UserRoundX,
} from "lucide-react";
import valRouter from "@/routes/valorant";

interface Props {
  userId: string;
  username: string;
  isBlocked: boolean;
}

const Options: React.FC<Props> = ({ userId, username, isBlocked }) => {
  const { user, login, logout } = useUser();
  const { triggerAlert } = useAuthReminder();
  const { unblock } = useBlock();
  const router = useRouter();
  const [_c, setCookie, removeCookie] = useCookies();
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const sameUser = user.id === userId;

  const handleReport = () => {
    if (user.id === defaultUser.id) return triggerAlert("cantReport");

    setReporting(true);
  };

  const handleBlock = () => {
    if (isBlocked) return unblock(userId, username);
    if (user.id === defaultUser.id) return triggerAlert("cantBlock");

    setBlocking(true);
  };

  async function exitHadler() {
    await unsubscribe();

    removeCookie("token", { path: "/" });
    logout();
    router.push("/login");
  }

  async function link() {
    try {
      BProgress.start();
      const url = await valRouter.auth();

      window.location.href = url;
    } catch (_error) {
      BProgress.done();
      toast.error("Error al vincular la cuenta");
    }
  }

  async function unlink() {
    try {
      BProgress.start();
      const data = await valRouter.unlink(user.id);

      login(data.user);
      setCookie("token", data.token, {
        path: "/",
        expires: getExpirationDate(),
      });

      toast.success("Cuenta desvinculada");
      BProgress.done();
    } catch (error) {
      toast.error("Error al desvincular la cuenta");
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex w-full justify-center gap-x-1.5 rounded-full p-2 text-threads hover:bg-(--hover) transition-all duration-300 cursor-pointer active:scale-90 focus:outline-hidden focus:ring-0 focus-visible:outline-none">
          <UserRoundCog size={24} className="text-(--text)" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => share("u", userId)}>
              Compartir perfil
              <Share />
            </DropdownMenuItem>
          </DropdownMenuGroup>

          {sameUser && (
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              {user.riotId ? (
                <DropdownMenuItem onClick={unlink}>
                  Desvincular cuenta
                  <Image
                    src="/riot.webp"
                    alt="riot-games"
                    width={20}
                    height={20}
                  />
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={link}>
                  Riot Games
                  <Image
                    src="/riot.webp"
                    alt="riot-games"
                    width={20}
                    height={20}
                  />
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          )}
          {!sameUser && (
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleReport}>
                Reportar
                <Flag />
              </DropdownMenuItem>
              <DropdownMenuItem
                className={isBlocked ? "" : "text-red-400"}
                onClick={handleBlock}
              >
                {isBlocked ? "Desbloquear" : "Bloquear"}
                {isBlocked ? <UserRoundCheck /> : <Ban />}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          )}
          {sameUser && (
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={exitHadler} className="text-red-400">
                Cerrar sesión
                <LogOut />
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setDeleting(true)}
                className="text-red-400"
              >
                Eliminar cuenta
                <UserRoundX />
              </DropdownMenuItem>
            </DropdownMenuGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Report open={reporting} setOpen={setReporting} target={{ userId }} />
      <Delete open={deleting} setOpen={setDeleting} onDeleted={exitHadler} />
      <Confirm
        open={blocking}
        setOpen={setBlocking}
        userId={userId}
        username={username}
      />
    </>
  );
};

export default Options;
