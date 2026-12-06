import React, { useState } from "react";
import interactionRouter from "@/routes/interactions";
import { toast } from "sonner";
import { CircleCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useUser } from "@/context/AuthContext";
import { useAuthReminder } from "@/context/AuthReminderProvider";
import { Poll as PollData } from "@/interfaces/Poll";
import { defaultUser } from "@/interfaces/User";
import { AppDispatch, RootState } from "@/store/store";
import { savePoll } from "@/store/pollsSlice";
import { timeLeft } from "@/lib/date";
import { getLatest, isOpen } from "@/lib/polls";
import { cn, stopPropagation } from "@/lib/utils";

interface Props {
  postId: string;
  data: PollData;
}

const Poll: React.FC<Props> = ({ postId, data }) => {
  const { user } = useUser();
  const { triggerAlert } = useAuthReminder();
  const saved = useSelector((state: RootState) => state.polls[postId]);
  const dispatch: AppDispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const poll = getLatest(data, saved);
  const { options, endsAt, total, voted, results } = poll;
  const open = isOpen(poll);

  const getPercentage = (i: number) => {
    if (!results || total === 0) return 0;
    return Math.round((results[i] / total) * 100);
  };

  const handleVote = async (option: number) => {
    if (user.id === defaultUser.id) return triggerAlert("cantVote");
    if (loading || option === voted) return;

    setLoading(true);
    try {
      const poll = await interactionRouter.vote(postId, option);
      dispatch(savePoll({ postId, poll }));
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={stopPropagation}
      className="flex flex-col gap-y-2 w-full cursor-default"
    >
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          disabled={!open}
          aria-pressed={voted === i}
          onClick={() => handleVote(i)}
          className={cn(
            "relative flex items-center justify-between gap-x-3 w-full min-h-11 px-4 py-2 overflow-hidden rounded-xl border border-(--border) text-sm text-left transition-all duration-500",
            open && "hover:border-(--placeholder) active:scale-98",
            !open && "cursor-default!",
            loading && "opacity-60",
          )}
        >
          <span
            style={{ width: `${getPercentage(i)}%` }}
            className={cn(
              "absolute inset-y-0 left-0 transition-all duration-500",
              voted === i ? "bg-(--text)/20" : "bg-(--text)/8",
            )}
          />
          <span className="relative flex items-center gap-x-2 min-w-0">
            <span
              className={cn("wrap-anywhere", voted === i && "font-semibold")}
            >
              {option}
            </span>
            {voted === i && <CircleCheck size={16} className="shrink-0" />}
          </span>
          {results && (
            <span className="relative font-semibold">{getPercentage(i)}%</span>
          )}
        </button>
      ))}
      <p className="text-xs text-(--placeholder)">
        {total} {total === 1 ? "voto" : "votos"} · {timeLeft(endsAt)}
      </p>
    </div>
  );
};

export default Poll;
