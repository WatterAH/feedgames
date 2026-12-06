import files from "./files";
import userService from "../service/userService";
import ValService from "../service/valService";
import { PostContent } from "../interfaces/Post";

const buildMatch = async (
  matchId: string,
  userId: string,
): Promise<PostContent | null> => {
  const user = await userService.find(userId, "id");
  const puuid = user.data?.riotId?.puuid;
  if (!puuid) return null;

  const valClient = new ValService();
  const region = await valClient.region(puuid);

  const data = await valClient.find(matchId, puuid, region);
  if (!data) return null;

  return { type: "valorant", data };
};

export const buildContent = async (
  content: PostContent | null,
  image: Express.Multer.File | undefined,
  userId: string,
): Promise<PostContent | null> => {
  const url = await files.uploadPostImage(image);
  if (url) return { type: "image", data: { url } };

  switch (content?.type) {
    case "valorant":
      return buildMatch(content.data.matchId, userId);
    case "pixelart": {
      const { gridSize, cells } = content.data;
      return { type: "pixelart", data: { gridSize, cells } };
    }
    default:
      return { type: "textonly", data: null };
  }
};
