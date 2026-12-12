import "./globals.css";
import Providers from "./providers";
import type { Metadata } from "next";
import "react-photo-view/dist/react-photo-view.css";
import { Pacifico, Raleway, Montserrat, Inter } from "next/font/google";
import { getValorantAssets } from "@/lib/assets";
import { SITE_URL } from "@/constants/server";

const description =
  "Comparte tus mejores jugadas, tus partidas de Valorant y tus clips con una comunidad que vive los videojuegos.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Feedgames",
  description,
  keywords:
    "gaming, community, feed, social, stats, valorant, esports, gamers, leaderboard, passion, share, follow, content creators, gameplay, interaction, statistics, gaming community, videojuegos, comunidad, feed, social, estadísticas, valorant, esports, gamers, clasificaciones, pasión, compartir, seguir, creadores de contenido, jugabilidad, interacción, estadísticas de juegos, comunidad gamer",

  openGraph: {
    title: "Feedgames: comparte tu pasión por los videojuegos",
    description,
    url: "/",
    siteName: "Feedgames",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Feedgames, la red social para gamers",
      },
    ],
    locale: "es_MX",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Feedgames: comparte tu pasión por los videojuegos",
    description,
    images: ["/opengraph-image.png"],
  },
};

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pacifico",
  weight: "400",
});

const raleway = Raleway({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-raleway",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const assets = await getValorantAssets();

  return (
    <html lang="es" className="" translate="no">
      <body
        id="body"
        className={`${pacifico.variable} ${raleway.variable} ${montserrat.variable} ${inter.variable} antialiased duration-500 bg-(--foreground) md:bg-(--background)`}
      >
        <Providers assets={assets}>{children}</Providers>
      </body>
    </html>
  );
}
