import { getSession } from "@/lib/client";
import { defaultUser } from "@/interfaces/User";
import { SITE_URL } from "@/constants/server";
import ProfilePage from "@/components/Layout/ProfilePage";
import userRouter from "@/routes/profile";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  try {
    const user = await userRouter.find(id, "");
    const imgId = user?.pfp;
    const src = imgId
      ? `${process.env.NEXT_PUBLIC_IMAGES}${imgId}`
      : `${SITE_URL}/default.png`;

    let text = "";
    let description = "";

    if (!user) {
      text = "Perfil no encontrado";
      description = "Este perfil no existe o fue eliminado.";
    } else {
      text = `${user.name} (@${user.username}) • Feedgames`;
      description =
        user.bio ||
        `Mira el perfil de ${user.username} y sus mejores partidas en Feedgames.`;
    }

    return {
      title: text,
      description: description,
      openGraph: {
        title: text,
        description: description,
        url: `/u/${id}`,
        siteName: "Feedgames",
        locale: "es_MX",
        type: "profile",
        images: [src],
      },
      twitter: {
        title: text,
        description: description,
        card: "summary",
        images: [src],
      },
    };
  } catch (error) {
    return {
      title: "Jugador no encontrado",
      description: "Este perfil no existe o fue eliminado.",
    };
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId, token } = await getSession();

  try {
    const user = await userRouter.find(id, userId, token);
    if (!user) throw new Error("User not found");
    return <ProfilePage {...user} />;
  } catch (error) {
    return <ProfilePage error={true} {...defaultUser} />;
  }
}
