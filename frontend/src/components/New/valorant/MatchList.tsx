import React from "react";
import ValMatch from "./ValMatch";
import Empty from "@/components/Layout/Empty";
import { CloudOff, Crosshair } from "lucide-react";
import { MatchesLoader } from "@/components/Layout/Loaders";
import { Match } from "@/interfaces/Valorant";

interface Props {
  matches: Match[];
  loading: boolean;
  error: boolean;
  onSelect: (match: Match) => void;
}

const MatchList: React.FC<Props> = ({ matches, loading, error, onSelect }) => {
  if (loading) return <MatchesLoader count={5} />;

  if (error) {
    return (
      <Empty
        icon={CloudOff}
        title="Riot no nos pasó tus partidas"
        text="Intenta en un rato."
      />
    );
  }

  if (matches.length === 0) {
    return (
      <Empty
        icon={Crosshair}
        title="Aún no hay partidas"
        text="¡Juega una y presúmela!"
      />
    );
  }

  return (
    <ul className="space-y-2">
      {matches.map((match) => (
        <ValMatch key={match.matchId} match={match} onSelect={onSelect} />
      ))}
    </ul>
  );
};

export default MatchList;
