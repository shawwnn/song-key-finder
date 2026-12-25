const recordingLabel = /^(?:official\s+)?(?:audio|(?:music|lyrics?|lyric)\s+video|video|visuali[sz]er|lyrics?)$/i;
const liveLabel = /^live(?:\s+(?:at|from|in|on)\s+.+|\s+(?:version|performance))?$/i;
const versionLabel = /^(?:acoustic(?:\s+version)?|cover(?:\s+(?:by\s+.+|version))?|(?:.+\s+)?remix)$/i;

function isRecordingLabel(value: string): boolean {
  return recordingLabel.test(value.trim()) || liveLabel.test(value.trim()) || versionLabel.test(value.trim());
}

export function stripYouTubeLabels(value: string): string {
  let title = value.trim().replace(/\s+/g, " ");
  for (;;) {
    const suffix = title.match(/\s*(?:\(([^()]*)\)|\[([^\[\]]*)\])$/)
      ?? title.match(/\s+[-–—]\s+(.+)$/);
    const label = suffix?.[1] ?? suffix?.[2] ?? suffix?.[3];
    if (!suffix || !label || !isRecordingLabel(label)) break;
    title = title.slice(0, suffix.index).trim();
  }
  return title;
}
