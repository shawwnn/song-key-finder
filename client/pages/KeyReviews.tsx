import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SongRowLayout } from "@/components/song-selection/SongRowLayout";
import { CommunityAvatars } from "@/components/saved-songs/CommunityAvatars";
import { CommunityReviewChoices } from "@/components/saved-songs/CommunityReviewChoices";
import { CommunityKeyPicker, keyDraft } from "@/components/saved-songs/CommunityKeyPicker";
import { CommunitySuggestDialog } from "@/components/saved-songs/CommunitySuggestDialog";
import { useKeyReviewerAccess } from "@/lib/use-key-reviewer-access";
import type { CommunityContext, CommunitySummary } from "@/lib/community-types";
import { useCommunityAction } from "@/lib/use-community-action";
import { listReviewPage, type ReviewCursor, type ReviewPost } from "@/features/key-reviews/review-repository";
type ReviewFilter = "all" | "pending" | "reviewed";

const filters: { value: ReviewFilter; label: string }[] = [
  { value: "all", label: "All" }, { value: "pending", label: "Needs review" }, { value: "reviewed", label: "Reviewed" },
];

function ReviewRow({ post, summary, context, own }: {
  post: ReviewPost; summary: CommunitySummary; context: CommunityContext; own: boolean;
}) {
  const { act, busy, message } = useCommunityAction();
  const client = useQueryClient();
  const reviewed = !(summary.needsReview ?? !summary.mySuggestion);
  const original = keyDraft(summary.key, summary.mode);
  const [draft, setDraft] = useState(original);
  const changed = draft.key !== original.key || draft.minor !== original.minor;
  const existing = summary.suggestions.find((item) => {
    const key = keyDraft(item.key, item.mode);
    return key.key === draft.key && key.minor === draft.minor;
  });
  async function save(action: Parameters<typeof act>[0]) {
    const saved = await act(action);
    if (saved) await client.invalidateQueries({ queryKey: ["key-reviews"] });
    return saved;
  }
  return <article className="border-b border-border py-4">
    <SongRowLayout title={post.title} url={post.source_url}
      heading={<h2 className="break-words font-semibold">{post.title}</h2>}>
      {post.artist && <p className="text-sm text-muted-foreground">{post.artist}</p>}
      <p className="font-display text-lg font-semibold text-primary">{summary.key} {summary.mode}</p>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <CommunityAvatars people={summary.avatars} count={summary.count} />
        <span>{summary.count} confirmations</span>
        <span>· {own ? "Own submission" : reviewed ? "Reviewed" : "Needs review"}</span>
      </div>
      {!own && <Dialog>
        <DialogTrigger asChild><Button size="sm" variant="outline">
          {reviewed ? "View review" : "Review key"}
        </Button></DialogTrigger>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Review {post.title}</DialogTitle>
            <DialogDescription>Choose an existing key to confirm for this recording.</DialogDescription>
          </DialogHeader>
          <CommunityKeyPicker value={draft} onChange={setDraft} title={post.title} suggestions={summary.suggestions} />
          {changed && existing && !existing.mine && existing.id !== summary.mySuggestion &&
            <Button disabled={busy} onClick={() => void save({
              name: "confirm_community_key", args: { p_post: post.id, p_suggestion: existing.id },
            })}>Confirm selected key</Button>}
          {changed && !existing && <CommunitySuggestDialog postId={post.id}
            current={`${summary.key} ${summary.mode}`} draft={draft} act={save} busy={busy} />}
          <CommunityReviewChoices postId={post.id} summary={summary} context={context} busy={busy} act={save} />
          <p role="status" className="text-sm text-muted-foreground">{message}</p>
        </DialogContent>
      </Dialog>}
    </SongRowLayout>
  </article>;
}

function ReviewList({ userId, context }: { userId: string; context: CommunityContext }) {
  const [filter, setFilter] = useState<ReviewFilter>("pending");
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(input.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [input]);
  const query = useInfiniteQuery({
    queryKey: ["key-reviews", userId, search],
    initialPageParam: null as ReviewCursor | null,
    queryFn: ({ pageParam }) => listReviewPage(search, pageParam),
    getNextPageParam: (page) => page.next ?? undefined,
    refetchInterval: 60_000,
    retry: false,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || !sentinel.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchNextPage();
    }, { rootMargin: "200px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const rows = (query.data?.pages ?? []).flatMap((page) => page.posts.flatMap((post) => {
    const summary = page.summaries.get(post.id);
    if (!summary) return [];
    const own = post.poster_id === userId;
    const state = own ? "own" : (summary.needsReview ?? !summary.mySuggestion) ? "pending" : "reviewed";
    return filter === "all" || filter === state ? [{ post, summary, own }] : [];
  }));

  return <>
    <div className="sticky top-16 z-30 mt-5 border-y border-border bg-background py-3">
      <label className="relative block">
        <span className="sr-only">Search songs or artists</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-5 text-muted-foreground" />
        <Input value={input} maxLength={100} onChange={(event) => setInput(event.target.value)}
          placeholder="Search songs or artists" className="pl-10" />
      </label>
      <div role="group" aria-label="Review filter" className="mt-3 flex flex-wrap gap-2">
        {filters.map((item) => <Button key={item.value} size="sm"
          variant={filter === item.value ? "default" : "outline"} aria-pressed={filter === item.value}
          onClick={() => setFilter(item.value)}>{item.label}</Button>)}
      </div>
    </div>
    {query.isPending && <p role="status" className="mt-4">Loading songs…</p>}
    {query.isError && <div role="alert" className="mt-4">
      <p>Could not load Key Reviews.</p>
      <Button variant="outline" onClick={() => void query.refetch()}>Retry</Button>
    </div>}
    <div className="mt-3">
      {rows.map(({ post, summary, own }) => <ReviewRow key={post.id} {...{ post, summary, context, own }} />)}
    </div>
    {!query.isPending && !query.isError && !hasNextPage && !rows.length && <div className="mt-5 rounded-lg border border-border bg-card p-5">
      <h2 className="font-display text-xl font-semibold">
        {search ? "No matching songs" : filter === "pending" ? "You're all caught up" : "No songs here yet"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {search ? "Try another title or artist." : filter === "pending" ? "There are no songs waiting for your review." : "Songs will appear here when available."}
      </p>
    </div>}
    {hasNextPage && <div ref={sentinel} className="py-5 text-center">
      <Button variant="outline" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
        {isFetchingNextPage ? "Loading…" : "Load more"}
      </Button>
    </div>}
  </>;
}

export default function KeyReviews() {
  const { status, user } = useAuth();
  const access = useKeyReviewerAccess();
  return <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
    <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Key Reviews</h1>
    <p className="mt-2 text-sm text-muted-foreground">Review song keys and track your confirmations.</p>
    {status === "signedOut" && <div className="mt-5"><p>Sign in to access Key Reviews.</p><AuthControl /></div>}
    {status === "unconfigured" && <p className="mt-5">Key Reviews is not configured.</p>}
    {status === "accessDenied" && <p className="mt-5">This account does not have app access.</p>}
    {(status === "loading" || (status === "signedIn" && access.isPending)) && <p role="status" className="mt-5">Checking reviewer access…</p>}
    {status === "signedIn" && access.isError && <div role="alert" className="mt-5">
      <p>Could not check reviewer access.</p>
      <Button variant="outline" onClick={() => void access.refetch()}>Retry</Button>
    </div>}
    {status === "signedIn" && access.data && !access.data.reviewer && <p className="mt-5">Key Reviewer access is required.</p>}
    {status === "signedIn" && user && access.data?.reviewer && <ReviewList key={user.id} userId={user.id} context={access.data} />}
  </section>;
}
