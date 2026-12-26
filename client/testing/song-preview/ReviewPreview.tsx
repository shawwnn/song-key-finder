import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CommunityKeyControl } from "@/components/saved-songs/CommunityKeyControl";
import { SongPostRow } from "@/components/saved-songs/SongPostRow";
import { PersonalReviewRow } from "@/features/key-reviews/PersonalReviewRow";
import type { CommunitySummary } from "@/lib/community-types";
import type { SongPost } from "@/lib/song-post";

const client = new QueryClient();
const post: SongPost = {
  id: "sample", posterId: "sample-owner", posterName: "Sample member", songId: null,
  title: "Morning Light", artist: "Sample Choir", sourceUrl: null, keyTonic: "G",
  mode: "Major", createdAt: "2026-12-01", deletedAt: null,
};
const summary: CommunitySummary = {
  postId: post.id, recordingId: "sample-recording", key: "G", mode: "Major", count: 2,
  avatars: [{ name: "Reviewer A", photo: null, initial: "A" }, { name: "Reviewer B", photo: null, initial: "B" }],
  suggestions: [
    { id: "sample-original", key: "G", mode: "Major", mine: false, count: 2 },
    { id: "sample-suggestion", key: "D", mode: "Minor", mine: false, count: 0 },
  ],
  keyChanges: false, adminOverride: false, mySuggestion: null, needsReview: true,
};

export function ReviewPreview() {
  return <QueryClientProvider client={client}>
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">My Posts</h2>
      <SongPostRow post={post} owner reviewCount={2} onChanged={() => {}}
        verification={<CommunityKeyControl post={post} owner={false} summary={summary}
          context={{ reviewer: false, admin: false }} />} />
      <SongPostRow post={{ ...post, id: "sample-pending", title: "A longer song title for the Sunday morning worship set" }}
        owner reviewCount={0} onChanged={() => {}} />
    </section>
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">Key Reviews</h2>
      <PersonalReviewRow history={false} entry={{
        post: { id: post.id, poster_id: post.posterId, title: post.title, artist: post.artist,
          source_url: null, created_at: "2026-12-01T00:00:00Z" },
        summary, pendingAt: null, reviewedAt: null,
      }} />
    </section>
  </QueryClientProvider>;
}
