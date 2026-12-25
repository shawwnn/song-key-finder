import { getSongVideoId } from "@/lib/song-identity";

export function VideoReference({ url }: { url: string }) {
  const id = getSongVideoId(url);
  return id ? (
    <a
      className="text-primary underline"
      href={`https://www.youtube.com/watch?v=${id}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Open YouTube reference
    </a>
  ) : (
    <p className="text-warning">Invalid legacy link</p>
  );
}
