import request from "@/lib/request";
import { PostInterface } from "@/interfaces/Post";
import { User } from "@/interfaces/User";
const URL = process.env.NEXT_PUBLIC_SERVER_HOST;

export const getUsers = async (
  searchTerm: string,
  userId: string,
): Promise<User[]> => {
  const term = encodeURIComponent(searchTerm);

  return request.get(`${URL}/search/users?searchTerm=${term}&userId=${userId}`);
};

export const getCurrentTerm = async (
  current: string,
  userId: string,
): Promise<PostInterface[]> => {
  const term = encodeURIComponent(current);

  return request.get(`${URL}/search/posts?searchTerm=${term}&userId=${userId}`);
};

export const loadTopLikedPosts = async (
  userId: string,
): Promise<PostInterface[]> => {
  return request.get(`${URL}/search/tendency?userId=${userId}`);
};
