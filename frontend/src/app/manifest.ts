import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Feedgames",
    short_name: "Feedgames",
    description: "Comparte tu pasión por los juegos",
    lang: "es-MX",
    start_url: "/home",
    display: "standalone",
    background_color: "#101010",
    theme_color: "#101010",
    categories: ["games", "social"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
