import files from "./files";
import { parseClip } from "./clips";
import { createPoll } from "./polls";
import clipService from "../service/clipService";
import musicService from "../service/musicService";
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

const buildClip = async (url: string): Promise<PostContent | null> => {
  const clip = parseClip(url);
  if (!clip) return null;

  const thumbnail = await clipService.find(clip);
  if (!thumbnail) return null;

  const image = await files.uploadThumbnail(thumbnail);
  return { type: "clip", data: { ...clip, image } };
};

const buildMusic = async (
  id: string,
  start: number,
  seconds: number,
): Promise<PostContent | null> => {
  const song = await musicService.find(id);
  if (!song) return null;

  return { type: "music", data: { ...song, start, end: start + seconds } };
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
    case "clip":
      return buildClip(content.data.url);
    case "music": {
      const { id, start, seconds } = content.data;
      return buildMusic(id, start, seconds);
    }
    case "poll": {
      const { options, days } = content.data;
      return { type: "poll", data: createPoll(options, days) };
    }
    default:
      return { type: "textonly", data: null };
  }
};
