import { isShareable, processMatch } from "../libs/valorant";
import { MatchShowCase, Player, Region } from "../interfaces/Valorant";

const regions: Region[] = ["ap", "br", "eu", "kr", "latam", "na"];

class ValService {
  private readonly clientID = process.env.RSO_CLIENT_ID!;
  private readonly clientSecret = process.env.RSO_CLIENT_SECRET!;
  private readonly apiKey = process.env.RIOT_API_KEY!;
  private readonly rsoUrl = "https://auth.riotgames.com";
  private readonly americasUrl = "https://americas.api.riotgames.com";
  private readonly defaultRegion = "na" as const;

  auth(state: string): string {
    const redirectUri = `${process.env.SERVER_URL}/oauth2-callback`;
    const searchParams = new URLSearchParams({
      client_id: this.clientID,
      response_type: "code",
      scope: "openid",
      state,
    });

    return `${this.rsoUrl}/authorize?redirect_uri=${redirectUri}&${searchParams.toString()}`;
  }

  async exchange(code: string): Promise<string | null> {
    const auth = `Basic ${Buffer.from(
      `${this.clientID}:${this.clientSecret}`,
    ).toString("base64")}`;

    const searchParams = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.SERVER_URL + "/oauth2-callback",
    });

    try {
      const res = await fetch(`${this.rsoUrl}/token`, {
        method: "POST",
        headers: {
          Authorization: auth,
        },
        body: searchParams,
      });

      if (!res.ok) return null;

      const tokens = await res.json();
      return tokens.access_token;
    } catch (error) {
      return null;
    }
  }

  async identify(accessToken: string): Promise<string | null> {
    try {
      const url = `${this.americasUrl}/riot/account/v1/accounts/me`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) return null;

      const riotId = await res.json();
      return riotId;
    } catch (error) {
      return null;
    }
  }

  async account(puuid: string): Promise<Player | null> {
    try {
      const url = `${this.americasUrl}/riot/account/v1/accounts/by-puuid/${puuid}`;
      const res = await fetch(url, {
        headers: {
          "X-Riot-Token": this.apiKey,
        },
      });

      if (!res.ok) return null;

      return await res.json();
    } catch (error) {
      return null;
    }
  }

  async region(puuid: string): Promise<Region> {
    try {
      const url = `${this.americasUrl}/riot/account/v1/active-shards/by-game/val/by-puuid/${puuid}`;
      const res = await fetch(url, {
        headers: {
          "X-Riot-Token": this.apiKey,
        },
      });

      if (!res.ok) return this.defaultRegion;

      const { activeShard } = await res.json();
      const region = regions.find((region) => region === activeShard);
      return region ?? this.defaultRegion;
    } catch (error) {
      return this.defaultRegion;
    }
  }

  async list(puuid: string, region: Region): Promise<string[] | null> {
    try {
      const url = `${this.regionUrl(region)}/val/match/v1/matchlists/by-puuid/${puuid}`;
      const res = await fetch(url, {
        headers: {
          "X-Riot-Token": this.apiKey,
        },
      });

      if (!res.ok) return null;

      const data = await res.json();
      return data.history
        .filter((match: any) => isShareable(match.queueId))
        .slice(0, 20)
        .map((match: any) => match.matchId);
    } catch (error) {
      return null;
    }
  }

  async find(
    matchId: string,
    puuid: string,
    region: Region,
  ): Promise<MatchShowCase | null> {
    try {
      const url = `${this.regionUrl(region)}/val/match/v1/matches/${matchId}`;
      const res = await fetch(url, {
        headers: {
          "X-Riot-Token": this.apiKey,
        },
      });

      if (!res.ok) return null;

      const data = await res.json();
      return processMatch(data, puuid);
    } catch (error) {
      return null;
    }
  }

  private regionUrl(region: Region) {
    return `https://${region}.api.riotgames.com`;
  }
}

export default ValService;
