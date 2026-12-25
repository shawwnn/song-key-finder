import { z } from "zod";
import { savedSongInputSchema } from "./saved-song";
import { validateSongUrl } from "./validate-song-url";

export const songPostInputSchema = savedSongInputSchema.transform((song) => {
  const source = song.sourceUrl ? validateSongUrl(song.sourceUrl) : null;
  return { ...song, videoId: source?.status === "valid" ? source.videoId : null };
});

export type SongPostInput = z.output<typeof songPostInputSchema>;

export interface SongPost {
  id: string;
  posterId: string;
  posterName: string;
  songId: string | null;
  title: string;
  artist: string | null;
  sourceUrl: string | null;
  keyTonic: string;
  mode: "Major" | "Minor";
  createdAt: string;
  deletedAt: string | null;
}
