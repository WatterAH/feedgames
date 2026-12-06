import { Metadata } from "next";
import MyPage from "./MyPage";
import { getSession } from "@/lib/client";
import userRouter from "@/routes/profile";
import { defaultUser } from "@/interfaces/User";
import { SITE_URL } from "@/constants/server";

export async function generateMetadata(): Promise<Metadata> {
  const { userId } = await getSession();

  try {
    const user = await userRouter.find(userId, "");
    const imgId = user?.pfp;
    const src = imgId
      ? `${process.env.NEXT_PUBLIC_IMAGES}/${imgId}`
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

export default async function Page() {
  const { userId, token } = await getSession();

  try {
    const data = await userRouter.find(userId, userId, token);
    return <MyPage {...data} />;
  } catch (error) {
    return <MyPage error={true} {...defaultUser} />;
  }
}
