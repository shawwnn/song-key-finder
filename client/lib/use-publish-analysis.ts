import { useCallback, useEffect, useState } from "react";
import { fetchYouTubeMetadata } from "./youtube-title";
import { publishSongPost } from "./song-post-repository";
import type { AnalysisSongToSave } from "@/components/analysis/SaveAnalysisResult";

type State =
  | { status: "loading" | "name" | "error" }
  | { status: "published" | "existing" | "deleted"; id: string };

export function usePublishAnalysis(userId: string, posterName: string, song: AnalysisSongToSave) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const { sourceUrl, keyTonic, mode } = song;
  const publish = useCallback(async (title: string, artist: string | null, confirmed = false) => {
    const result = await publishSongPost(userId, posterName, {
      songTitle: title, artist, sourceUrl, keyTonic, mode,
    }, confirmed);
    setState({ status: result.kind, id: result.post.id });
  }, [userId, posterName, sourceUrl, keyTonic, mode]);

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    async function run() {
      if (!sourceUrl) { setState({ status: "name" }); return; }
      let metadata;
      try { metadata = await fetchYouTubeMetadata(sourceUrl); }
      catch { if (active) setState({ status: "name" }); return; }
      if (!active) return;
      try { await publish(metadata.title, metadata.author_name || null); }
      catch { if (active) setState({ status: "error" }); }
    }
    void run();
    return () => { active = false; };
  }, [sourceUrl, publish, attempt]);

  return { state, publish, retry: () => setAttempt((value) => value + 1) };
}
