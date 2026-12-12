import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppDispatch } from "@/store/store";
import { hideAuthor } from "@/store/actions";
import interactionRouter from "@/routes/interactions";

export const useBlock = () => {
  const router = useRouter();
  const dispatch: AppDispatch = useDispatch();

  const block = (userId: string, username: string) => {
    toast.promise(interactionRouter.block(userId), {
      loading: "Bloqueando...",
      success: () => {
        dispatch(hideAuthor(userId));
        router.refresh();
        return `Bloqueaste a @${username}`;
      },
      error: (err) => err.message,
    });
  };

  const unblock = (userId: string, username: string) => {
    toast.promise(interactionRouter.unblock(userId), {
      loading: "Desbloqueando...",
      success: () => {
        router.refresh();
        return `Desbloqueaste a @${username}`;
      },
      error: (err) => err.message,
    });
  };

  return { block, unblock };
};
