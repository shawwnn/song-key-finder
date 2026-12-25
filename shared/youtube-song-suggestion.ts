import { stripYouTubeLabels } from "./youtube-song-labels";
import { formatSongTitle } from "./song-title";

export type SongSuggestion = { title: string; artist: string | null; needsReview: boolean };

function channelIdentity(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").replace(/(?:vevo|topic)$/, "");
}

function matchesChannel(credit: string, identity: string): boolean {
  const names = credit.split(/\s+(?:feat\.?|ft\.?|&|and)\s+/i);
  return Boolean(identity && (channelIdentity(credit) === identity ||
    names.some((name) => channelIdentity(name) === identity)));
}

function formatCredit(credit: string): string {
  return credit.trim().replace(/\s+(?:feat\.?|ft\.?)\s+/gi, " & ");
}

export function suggestYouTubeSong(videoTitle: string, channel?: string | null): SongSuggestion {
  let title = stripYouTubeLabels(videoTitle);
  const cover = videoTitle.match(/[([]cover\s+by\s+([^\])]+)[\])]/i);
  let artist = cover?.[1]?.trim() || null;
  let needsReview = false;
  const pair = title.split(/\s+[-–—]\s+/);
  if (pair.length === 2) {
    const identity = channel ? channelIdentity(channel) : "";
    if (matchesChannel(pair[0], identity)) {
      artist = artist || formatCredit(pair[0]);
      title = pair[1].trim();
    } else if (matchesChannel(pair[1], identity)) {
      artist = artist || formatCredit(pair[1]);
      title = pair[0].trim();
    } else {
      needsReview = true;
    }
  } else if (pair.length > 2) {
    needsReview = true;
  }
  const feature = title.match(/\s*[([](?:feat\.?|ft\.?)\s+([^\])]+)[\])]$/i);
  if (feature) {
    title = title.slice(0, feature.index).trim();
    if (artist) artist += ` & ${feature[1].trim()}`;
    else needsReview = true;
  }
  const songs = title.split(/\s+\/\s+/).map((part) => part.trim());
  if (songs.every(Boolean)) title = songs.join(" & ");
  if (!title || /\b(?:playlist|compilation|worship session|praise medley)\b/i.test(title)) needsReview = true;
  return { title: formatSongTitle(title), artist, needsReview };
}
