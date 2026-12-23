import { useEffect, useRef, useState } from "react";
import { validateSongUrl } from "./validate-song-url";
import { fetchYouTubeMetadata, type YouTubeOEmbedResponse } from "./youtube-title";

export function useYouTubeSmartFill(url: string) {
  const request = useRef<AbortController | null>(null);
  const [proposal, setProposal] = useState<YouTubeOEmbedResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setProposal(null);
    setError("");
    setLoading(false);
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [url]);

  async function lookup() {
    if (validateSongUrl(url).status !== "valid") {
      setError("Enter a valid YouTube link before using Smart Fill.");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 8000);
    setLoading(true);
    setError("");
    try {
      const result = await fetchYouTubeMetadata(url, controller.signal);
      if (!controller.signal.aborted) setProposal(result);
    } catch {
      if (request.current === controller) setError("Could not read YouTube details. Try again or enter them manually.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) setLoading(false);
    }
  }
  return { proposal, loading, error, lookup, clear: () => setProposal(null) };
}
