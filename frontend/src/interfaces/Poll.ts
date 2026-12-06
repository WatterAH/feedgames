export type PollDays = 1 | 3 | 7;

export interface Poll {
  options: string[];
  endsAt: string;
  total: number;
  voted: number | null;
  results: number[] | null;
}

export interface PollDraft {
  options: string[];
  days: PollDays;
}
