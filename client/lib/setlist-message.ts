interface MessageSong {
  title: string;
  key?: string;
  youtubeUrl?: string;
}

export function formatSetlistMessage(songs: readonly (MessageSong | null)[]) {
  return songs
    .filter((song) => song !== null)
    .map((song) =>
      [song.title, song.key, song.youtubeUrl].filter(Boolean).join(" — "),
    )
    .join("\n");
}
