import React from "react";
import Post from "@/components/Post/Post";
import Thread from "@/components/Post/Thread";
import Empty, { EmptyState } from "./Empty";
import { Gamepad2 } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PostInterface } from "@/interfaces/Post";
import { PostsLoader } from "./Loaders";

interface Props {
  posts: PostInterface[];
  getPost: () => void;
  hasMore: boolean;
  failed?: boolean;
  empty?: EmptyState;
}

const PostContainer: React.FC<Props> = ({
  posts,
  hasMore,
  failed = false,
  empty = {
    icon: Gamepad2,
    title: "Aquí no hay nada todavía",
    text: "Vuelve en un rato, alguien está a punto de publicar.",
  },
  getPost,
}) => {
  return posts.length != 0 ? (
    <InfiniteScroll
      key={`failed-${failed}`}
      className="mt-1"
      dataLength={posts.length}
      hasMore={hasMore}
      loader={<PostsLoader count={2} />}
      next={getPost}
    >
      {posts.map((post) =>
        post.parent === undefined ? (
          <Post data={post} key={post.id} />
        ) : (
          <Thread data={post} key={post.id} />
        ),
      )}
    </InfiniteScroll>
  ) : (
    <Empty {...empty} />
  );
};

export default PostContainer;
