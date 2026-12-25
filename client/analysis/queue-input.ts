import { queueVideoId } from "@shared/analysis-queue-request";

export function parseQueueInput(input: string): { urls: string[]; error?: string } {
  const urls = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!urls.length) return { urls, error: "Add at least one YouTube link." };
  if (urls.length > 10) return { urls, error: "Add up to 10 links at a time." };
  const ids = urls.map(queueVideoId);
  if (ids.some((id) => !id)) return { urls, error: "Enter a valid HTTPS YouTube video link on each line." };
  if (new Set(ids).size !== ids.length) return { urls, error: "Remove duplicate video links." };
  return { urls };
}
