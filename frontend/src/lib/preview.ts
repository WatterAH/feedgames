import { PostInterface } from "@/interfaces/Post";
import { POSTS_IMAGES_URL } from "@/constants/server";
import { getValorantAssets } from "./assets";

const summaries: Record<PostInterface["content"]["type"], string> = {
  image: "Compartió una imagen",
  clip: "Compartió un clip",
  music: "Compartió una canción",
  poll: "Abrió una encuesta. ¡Entra a votar!",
  pixelart: "Dibujó un pixel art",
  valorant: "Compartió una partida de Valorant",
  textonly: "Publicó en Feedgames",
};

export const getSummary = (post: PostInterface) => {
  const text = post.text.trim();
  if (text) return text.slice(0, 200);

  const { type, data } = post.content;
  if (type === "music") return `Compartió ${data.title} de ${data.artist}`;

  return summaries[type];
};

export const getPreview = async (post: PostInterface) => {
  const { type, data } = post.content;

  switch (type) {
    case "image":
      return POSTS_IMAGES_URL + data.url;
    case "clip":
      return data.image ? POSTS_IMAGES_URL + data.image : null;
    case "music":
      return `https://i.ytimg.com/vi/${data.id}/hqdefault.jpg`;
    case "valorant": {
      const { maps } = await getValorantAssets();
      return maps[data.mapId]?.mapIcon ?? null;
    }
    default:
      return null;
  }
};
