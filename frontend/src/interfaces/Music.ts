export type MusicSeconds = 15 | 30;

export interface Song {
  id: string;
  title: string;
  artist: string;
}

export interface Music extends Song {
  start: number;
  end: number;
}
