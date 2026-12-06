import { Poll } from "@/interfaces/Poll";

export const isOpen = (poll: Poll) => Date.parse(poll.endsAt) > Date.now();

export const getLatest = (fetched: Poll, saved?: Poll) => {
  if (!saved) return fetched;
  if (fetched.voted !== saved.voted) return saved;

  return fetched.total >= saved.total ? fetched : saved;
};
