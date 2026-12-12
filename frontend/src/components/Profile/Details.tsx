import React from "react";
import Riot from "./Riot";
import { User } from "@/interfaces/User";
import { CalendarDays } from "lucide-react";
import { joined } from "@/lib/date";
import { cn } from "@/lib/utils";

interface Props {
  data: User;
  detailsClass: string;
}

const Details: React.FC<Props> = ({ data, detailsClass }) => {
  const { followers, followed, created_at, riotId } = data;

  return (
    <div
      className={cn("flex flex-col gap-y-2 font-inter text-sm", detailsClass)}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-x-1.5">
          <CalendarDays size={15} />
          Se unió en {joined(created_at)}
        </span>
        {riotId?.gameName && <Riot {...riotId} />}
      </div>
      <p className="flex gap-x-3">
        <span>
          <b className="font-bold">{followers}</b>{" "}
          <span className="opacity-75">
            {followers === 1 ? "seguidor" : "seguidores"}
          </span>
        </span>
        <span>
          <b className="font-bold">{followed}</b>{" "}
          <span className="opacity-75">
            {followed === 1 ? "seguido" : "seguidos"}
          </span>
        </span>
      </p>
    </div>
  );
};

export default Details;
