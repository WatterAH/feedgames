import Image from "next/image";
import { Match } from "@/interfaces/Valorant";
import { getKDAStats } from "@/lib/valorant";
import { useAgent, useMap } from "@/context/ValorantContext";
import { ChevronRight, Crosshair, Star, Swords } from "lucide-react";

interface Props {
  match: Match;
  onSelect: (match: Match) => void;
}

const ValMatch: React.FC<Props> = ({ match, onSelect }) => {
  const map = useMap(match.mapId);
  const agent = useAgent(match.characterId);
  const kda = getKDAStats(match.playerStats);

  const handleClick = () => onSelect(match);

  return (
    <li
      onClick={handleClick}
      className="flex flex-col hover:cursor-pointer border border-(--border) rounded-lg shadow-sm max-w-xs w-full mx-auto"
    >
      <div className="relative overflow-hidden">
        <span className="absolute z-20 flex items-center gap-x-3">
          {agent?.agentImg && (
            <Image
              src={agent.agentImg}
              width={64}
              height={64}
              alt={agent.agentName}
              className="rounded-t-lg"
            />
          )}
          <div>
            <h3 className="font-bold font-raleway text-white">
              {agent?.agentName}
            </h3>
            <span className="text-white text-sm font-raleway font-medium flex items-center justify-center">
              {map?.mapName} | {match.queueId}
            </span>
          </div>
        </span>
        <div className="relative w-full h-16 rounded-t-lg overflow-hidden bg-(--loader)">
          {map?.mapIcon && (
            <Image
              src={map.mapIcon}
              alt={map.mapName}
              fill
              className="w-full rounded-t-lg blur-[1px]"
              loading="eager"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          )}
        </div>
      </div>
      <div className="flex justify-between px-3 py-1 font-medium text-xs text-(--text)">
        <span className="flex items-center justify-center gap-x-0.5">
          <Crosshair className="text-(--placeholder) h-4" />
          {kda}
        </span>
        <span className="flex items-center justify-center gap-x-0.5">
          <Star className="text-(--placeholder) h-4" />
          {match.scorePerRound}
        </span>
        <span className="flex items-center justify-center gap-x-0.5">
          <Swords className="text-(--placeholder) h-4" />
          {match.results}
        </span>
        <span className="p-0.5 bg-(--placeholder) rounded-md">
          <ChevronRight className="h-5" />
        </span>
      </div>
    </li>
  );
};

export default ValMatch;
