export function VideoReference({ url }: { url: string }) {
  let safe = false;
  try {
    const parsed = new URL(url);
    safe =
      parsed.protocol === "https:" &&
      ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(
        parsed.hostname,
      );
  } catch {
    /* Legacy links may be invalid. */
  }
  return safe ? (
    <a
      className="text-primary underline"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      Open YouTube reference
    </a>
  ) : (
    <p className="text-warning">Invalid legacy link</p>
  );
}
