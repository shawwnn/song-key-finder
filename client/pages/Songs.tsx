import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthProvider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CommunityKeyControl } from "@/components/saved-songs/CommunityKeyControl";
import { SongPostRow } from "@/components/saved-songs/SongPostRow";
import { useKeyReviewerAccess } from "@/lib/use-key-reviewer-access";
import { listSongView, type SongSort } from "@/lib/song-post-list";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function Songs({ mineOnly = false }: { mineOnly?: boolean }) {
  const { status, user } = useAuth();
  const [params] = useSearchParams();
  const postId = params.get("post");
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SongSort>("posted");
  const [descending, setDescending] = useState(true);
  const client = useQueryClient();
  const access = useKeyReviewerAccess();
  const enabled = status === "signedIn" && Boolean(user?.id);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(input.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [input]);

  const query = useInfiniteQuery({
    queryKey: ["song-view", user?.id, mineOnly, search, sort, descending],
    enabled, initialPageParam: 0,
    queryFn: ({ pageParam }) => listSongView({ mine: mineOnly, search, sort, descending, offset: pageParam }),
    getNextPageParam: (page) => page.next, retry: false, refetchInterval: 60_000,
  });
  const linked = useQuery({
    queryKey: ["song-view", user?.id, mineOnly, "post", postId],
    enabled: enabled && Boolean(postId && uuid.test(postId)),
    queryFn: () => listSongView({ mine: mineOnly, search: "", sort: "posted",
      descending: true, offset: 0, postId: postId! }),
    retry: false,
  });
  const pinned = linked.data?.entries[0];
  const entries = (query.data?.pages.flatMap((page) => page.entries) ?? []).filter((entry) =>
    !pinned || (entry.post.id !== pinned.post.id &&
      (mineOnly || !pinned.summary.recordingId || entry.summary.recordingId !== pinned.summary.recordingId)));
  if (pinned) entries.unshift(pinned);
  useEffect(() => {
    if (pinned) document.getElementById(`song-post-${pinned.post.id}`)?.scrollIntoView?.({ block: "center" });
  }, [pinned?.post.id]);

  const heading = mineOnly ? "My Posts" : "Songs";
  if (!enabled) {
    const message = status === "loading" ? "Checking your sign-in…" :
      status === "unconfigured" ? "Songs are not configured in this environment." :
      status === "accessDenied" ? "This account cannot access shared songs." : "Sign in to browse and share songs.";
    return <main className="mx-auto max-w-5xl space-y-5 px-4 py-8">
      <h1 className="font-display text-3xl font-semibold">{heading}</h1>
      <p role="status">{message}</p>
    </main>;
  }

  return <main className="mx-auto max-w-5xl space-y-5 px-4 py-8">
    <h1 className="font-display text-3xl font-semibold">{heading}</h1>
    <p className="text-sm text-muted-foreground">{mineOnly
      ? "Manage all your posts, including those awaiting review."
      : "Browse recordings with at least one key reviewer confirmation."}</p>
    <div className="flex flex-wrap gap-4 text-sm">
      <Link to={mineOnly ? "/songs" : "/my-posts"} className="text-primary underline">
        {mineOnly ? "Browse Songs" : "My Posts"}
      </Link>
      <Link to="/saved-songs" className="text-primary underline">Review older private saves</Link>
    </div>
    <Input aria-label="Search title or artist" placeholder="Search title or artist" maxLength={100}
      value={input} onChange={(event) => setInput(event.target.value)} />
    <div className="flex items-center gap-2">
      <label htmlFor="song-sort" className="text-sm">Sort</label>
      <select id="song-sort" value={sort} onChange={(event) => {
        const value = event.target.value as SongSort;
        setSort(value); setDescending(value !== "title");
      }} className="min-h-10 rounded-md border border-input bg-background px-2">
        <option value="posted">Date posted</option><option value="title">Song title</option>
        <option value="used">Date used</option>
      </select>
      <Button variant="outline" size="icon" aria-label="Reverse sort order"
        onClick={() => setDescending((value) => !value)}>{descending ? "↓" : "↑"}</Button>
    </div>
    {postId && !uuid.test(postId) && <p role="status">That post is no longer available.</p>}
    {postId && linked.isSuccess && !pinned && <p role="status">
      That post is unavailable in this view. {!mineOnly && <Link className="text-primary underline"
        to={`/my-posts?post=${encodeURIComponent(postId)}`}>Check My Posts</Link>}
    </p>}
    {linked.isError && postId && <p role="alert">Could not open the linked post.</p>}
    {query.isPending && <p role="status">Loading songs…</p>}
    {query.isError && <div role="alert"><p>Could not load {heading}.</p>
      <Button variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>}
    {entries.map(({ post, summary, lastUsedOn }) => <SongPostRow key={post.id} post={post}
      owner={post.posterId === user.id} userId={user.id} lastUsedOn={lastUsedOn ?? undefined}
      recordingLinked={Boolean(summary.recordingId)}
      verification={<CommunityKeyControl post={post} owner={post.posterId === user.id}
        summary={summary} context={access.data} />}
      highlighted={post.id === postId} reviewCount={mineOnly ? summary.count : undefined}
      onChanged={() => void client.invalidateQueries({ queryKey: ["song-view"] })} />)}
    {!query.isPending && !query.isError && !entries.length && <p className="text-sm text-muted-foreground">
      {mineOnly ? "No posts found." : "No reviewed songs found."}</p>}
    {query.hasNextPage && <Button variant="outline" disabled={query.isFetchingNextPage}
      onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading…" : "Load more"}</Button>}
  </main>;
}
