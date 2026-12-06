import { Poll } from "../interfaces/Poll";

const DAY = 24 * 60 * 60 * 1000;

export const createPoll = (options: string[], days: number): Poll => ({
  options: options.map((option) => option.trim()),
  endsAt: new Date(Date.now() + days * DAY).toISOString(),
});

export const isOpen = (poll: Poll) => Date.parse(poll.endsAt) > Date.now();
