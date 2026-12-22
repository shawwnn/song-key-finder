interface MessageSong {
  title: string;
  key?: string;
  youtubeUrl?: string;
}

interface MessageSection {
  leader: { name: string } | null;
  slots: readonly (MessageSong | null)[];
}

export interface SetlistMessage {
  serviceDate: string;
  serviceLabel: string;
  sample?: boolean;
  praise: MessageSection;
  worship: MessageSection;
}

export function formatSetlistMessage(setlist: SetlistMessage): string {
  const date = new Date(`${setlist.serviceDate}T00:00:00Z`);
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(setlist.serviceDate) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === setlist.serviceDate;
  const dateLabel = validDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(date)
    : setlist.serviceDate;

  function section(label: string, value: MessageSection) {
    const songs = value.slots.filter(
      (song): song is MessageSong => song !== null,
    );
    const lines = songs.length
      ? songs.map((song, index) =>
          [
            `${index + 1}. ${song.title}${song.key ? ` — ${song.key}` : ""}`,
            ...(song.youtubeUrl ? [`   ${song.youtubeUrl}`] : []),
          ].join("\n"),
        )
      : ["Songs: Pending"];
    return [
      label,
      `Leader: ${value.leader?.name || "To be assigned"}`,
      ...lines,
    ].join("\n");
  }

  return [
    ...(setlist.sample ? ["Sample setlist"] : []),
    setlist.serviceLabel,
    dateLabel,
    "",
    section("PRAISE", setlist.praise),
    "",
    section("WORSHIP", setlist.worship),
  ].join("\n");
}

export function hasSetlistContent(
  setlist: Pick<SetlistMessage, "praise" | "worship">,
) {
  return [setlist.praise, setlist.worship].some(
    (section) => Boolean(section.leader) || section.slots.some(Boolean),
  );
}
