import { ValorantAgent, ValorantMap } from "@/interfaces/Valorant";

interface ApiMap {
  mapUrl: string;
  displayName: string;
  listViewIcon: string | null;
}

interface ApiAgent {
  uuid: string;
  displayName: string;
  displayIcon: string | null;
}

class AssetsRouter {
  private url = "https://valorant-api.com/v1";

  async maps(): Promise<Record<string, ValorantMap>> {
    const maps = await this.get<ApiMap[]>("maps");

    const entries = maps.map((map) => [
      map.mapUrl,
      { mapName: map.displayName, mapIcon: map.listViewIcon },
    ]);

    return Object.fromEntries(entries);
  }

  async agents(): Promise<Record<string, ValorantAgent>> {
    const agents = await this.get<ApiAgent[]>("agents");

    const entries = agents.map((agent) => [
      agent.uuid,
      { agentName: agent.displayName, agentImg: agent.displayIcon },
    ]);

    return Object.fromEntries(entries);
  }

  private async get<T>(path: string): Promise<T> {
    const res = await fetch(`${this.url}/${path}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Valorant API: ${res.status}`);

    const { data } = await res.json();
    return data;
  }
}

const assetsRouter = new AssetsRouter();

export default assetsRouter;
