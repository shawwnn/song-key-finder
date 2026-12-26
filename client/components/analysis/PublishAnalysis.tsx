import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { usePublishAnalysis } from "@/lib/use-publish-analysis";
import type { AnalysisSongToSave } from "./SaveAnalysisResult";
import { PublishedVerificationStatus } from "./PublishedVerificationStatus";
import { NameAnalysisDialog } from "./NameAnalysisDialog";
export function PublishAnalysis({ userId, posterName, song, onViewPost }: {
  userId: string; posterName: string; song: AnalysisSongToSave; onViewPost?: () => void;
}) {
  const { state, publish, retry } = usePublishAnalysis(userId, posterName, song);
  if (state.status === "loading") return <p role="status">Publishing your post…</p>;
  if (state.status === "error") return <div role="alert">
    <p>Could not publish your post.</p><Button onClick={retry}>Retry</Button>
  </div>;
  if (state.status === "name") return <NameAnalysisDialog onPublish={publish} suggestion={state.suggestion} />;
  if (state.status === "deleted") return <NameAnalysisDialog onPublish={publish} restore />;
  return <div role="status" className="space-y-3">
    <p>{state.status === "existing" ? "Already in My Posts" : "Analysis published to My Posts"}</p>
    {"id" in state && <PublishedVerificationStatus postId={state.id} userId={userId} />}
    {"id" in state && <Button asChild variant="secondary">
      <Link to={`/my-posts?post=${state.id}`} onClick={onViewPost}>View post</Link>
    </Button>}
  </div>;
}
