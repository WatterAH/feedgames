import React, { useState } from "react";
import MatchButton from "./MatchButton";
import MatchList from "./MatchList";
import { Match } from "@/interfaces/Valorant";
import { useUser } from "@/context/AuthContext";
import { ContentObject } from "@/interfaces/Post";
import { useGetMatches } from "@/hooks/useValorant";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X } from "lucide-react";

interface Props {
  setContent: (content: ContentObject) => void;
}

const MatchInput: React.FC<Props> = ({ setContent }) => {
  const { user } = useUser();
  const { getMatches, ...list } = useGetMatches();
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    setIsOpen(true);
    getMatches();
  };

  const handleSelect = (match: Match) => {
    setContent({ type: "valorant", data: match });
    setIsOpen(false);
  };

  return (
    <>
      <MatchButton onOpen={handleOpen} linked={!!user.riotId} />
      {user.riotId && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent showCloseButton={false} className="sm:max-w-sm">
            <DialogHeader className="border-b flex items-center py-3">
              <DialogTitle>
                Valorant Tracker ({user.riotId.gameName})
              </DialogTitle>
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-2 top-0 hover:bg-(--hover) rounded-full p-2"
              >
                <X />
              </button>
            </DialogHeader>
            <div className="h-[60vh] overflow-y-auto">
              <MatchList {...list} onSelect={handleSelect} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default MatchInput;
