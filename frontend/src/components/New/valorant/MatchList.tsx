import React from "react";
import ValMatch from "./ValMatch";
import Empty from "@/components/Layout/Empty";
import Loader from "@/components/ui/Loader";
import { Match } from "@/interfaces/Valorant";

interface Props {
  matches: Match[];
  loading: boolean;
  error: boolean;
  onSelect: (match: Match) => void;
}

const MatchList: React.FC<Props> = ({ matches, loading, error, onSelect }) => {
  if (loading) {
    return (
      <div className="py-6">
        <Loader size="large" color="dark" />
      </div>
    );
  }

  if (error) {
    return <Empty text="Riot no nos pasó tus partidas. Intenta en un rato." />;
  }

  if (matches.length === 0) {
    return <Empty text="Aún no hay partidas. ¡Juega una y presúmela!" />;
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
