import { SongVideoThumbnail } from "./SongVideoThumbnail";

export function FeaturedSongVideo({ videoId, title }: { videoId: string; title: string }) {
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  return <SongVideoThumbnail url={url} title={title} featured />;
}
