import { getSession } from "@/lib/client";
import { defaultPost } from "@/interfaces/Post";
import PostPage from "@/components/Layout/PostPage";
import postRouter from "@/routes/post";
import { Metadata } from "next";
import { getPreview, getSummary } from "@/lib/preview";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  try {
    const post = await postRouter.find(id, "");
    const { name, username } = post.user;

    const title = `${name.trim()} (@${username}) en Feedgames`;
    const description = getSummary(post);
    const image = (await getPreview(post)) ?? "/opengraph-image.png";
    const url = `/p/${id}`;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: "Feedgames",
        locale: "es_MX",
        type: "article",
        images: [image],
      },
      twitter: {
        title,
        description,
        card: "summary_large_image",
        images: [image],
      },
    };
  } catch (error) {
    return {
      title: "Post no encontrado",
      description: "Esta publicación no existe.",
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
    const post = await postRouter.find(id, userId, token);
    return <PostPage {...post} />;
  } catch (error) {
    return <PostPage error={true} {...defaultPost} />;
  }
}
