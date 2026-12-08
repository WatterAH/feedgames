import React from "react";
import Post from "@/components/Post/Post";
import Empty from "./Empty";
import InfiniteScroll from "react-infinite-scroll-component";
import { PostInterface } from "@/interfaces/Post";
import { PostsLoader } from "./Loaders";

interface Props {
  posts: PostInterface[];
  getPost: () => void;
  hasMore: boolean;
  failed?: boolean;
}

const PostContainer: React.FC<Props> = ({
  posts,
  hasMore,
  failed = false,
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
      {posts.map((post) => (
        <Post data={post} key={post.id} />
      ))}
    </InfiniteScroll>
  ) : (
    <Empty text="Parece que no hay posts..." />
  );
};

export default PostContainer;
