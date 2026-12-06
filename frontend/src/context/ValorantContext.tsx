import React, { ReactNode, createContext, useContext } from "react";
import {
  ValorantAgent,
  ValorantAssets,
  ValorantMap,
} from "@/interfaces/Valorant";

interface Props {
  assets: ValorantAssets;
  children: ReactNode;
}

const defaultAssets: ValorantAssets = { maps: {}, agents: {} };

const ValorantContext = createContext<ValorantAssets>(defaultAssets);

export const ValorantProvider: React.FC<Props> = ({ assets, children }) => {
  return (
    <ValorantContext.Provider value={assets}>
      {children}
    </ValorantContext.Provider>
  );
};

export const useMap = (mapId: string): ValorantMap | undefined => {
  const { maps } = useContext(ValorantContext);
  return maps[mapId];
};

export const useAgent = (agentId: string): ValorantAgent | undefined => {
  const { agents } = useContext(ValorantContext);
  return agents[agentId];
};
