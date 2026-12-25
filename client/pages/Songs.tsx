import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { CommunityKeyControl } from "@/components/saved-songs/CommunityKeyControl";
import { useCommunityVerification } from "@/lib/use-community-verification";
import { SongPostRow } from "@/components/saved-songs/SongPostRow";
import { listSongPosts, readVisibleSongUsage } from "@/lib/song-post-list";
import type { SongPost } from "@/lib/song-post";

function compareUsage(a: SongPost, b: SongPost, usage: Map<string, string>, latest: boolean) {
  const left = usage.get(a.songId ?? "");
  const right = usage.get(b.songId ?? "");
  if (!left || !right) return left ? -1 : right ? 1 : 0;
  return latest ? right.localeCompare(left) : left.localeCompare(right);
}

export default function Songs() {
  const { status, user } = useAuth();
  const [searchParams] = useSearchParams();
  const postId = searchParams.get("post");
  const scrolledPost = useRef<string | null>(null);
  const [posts, setPosts] = useState<SongPost[]>([]);
  const [usage, setUsage] = useState<Map<string, string>>(new Map());
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("posted");
  const [descending, setDescending] = useState(true);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const postIds = useMemo(() => posts.map((post) => post.id), [posts]);
  const verification = useCommunityVerification(postIds, status === "signedIn" ? user?.id : undefined, reload);
  useEffect(() => {
    if (status !== "signedIn") {
      setPosts([]);
      setUsage(new Map());
      setError(false);
      setLoading(status === "loading");
      return;
    }
    setLoading(true);
    setError(false);
    void listSongPosts().then(async (items) => {
      setPosts(items);
      setUsage(await readVisibleSongUsage(items.flatMap((post) => post.songId ? [post.songId] : [])));
    }).catch(() => setError(true)).finally(() => setLoading(false));
  }, [reload, status]);
  useEffect(() => {
    if (!postId) { scrolledPost.current = null; return; }
    if (status !== "signedIn" || loading || error || scrolledPost.current === postId) return;
    if (!posts.some((post) => post.id === postId)) return;
    const target = document.getElementById(`song-post-${postId}`);
    if (!target) return;
    scrolledPost.current = postId;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error, loading, postId, posts, status]);
  const visible = useMemo(() => posts
    .filter((post) => post.id === postId || tab === "all" || post.posterId === user?.id)
    .filter((post) => post.id === postId || `${post.title} ${post.artist ?? ""}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (postId && a.id !== b.id) return a.id === postId ? -1 : b.id === postId ? 1 : 0;
      const result = sortBy === "title" ? a.title.localeCompare(b.title) :
        sortBy === "used" ? compareUsage(a, b, usage, descending) :
        a.createdAt.localeCompare(b.createdAt);
      return descending ? -result : result;
    }),
  [posts, tab, user?.id, search, sortBy, descending, usage, postId]);
  if (status !== "signedIn") {
    const message = status === "loading" ? "Checking your sign-in…" :
      status === "unconfigured" ? "Songs are not configured in this environment." :
      status === "accessDenied" ? "This account cannot access shared songs." :
      "Sign in to browse and share songs.";
    return <main className="mx-auto max-w-5xl space-y-5 px-4 py-8">
      <h1 className="font-display text-3xl font-semibold">Songs</h1>
      <p role={status === "loading" ? "status" : "note"}>{message}</p>
    </main>;
  }
  return <main className="mx-auto max-w-5xl space-y-5 px-4 py-8">
    <h1 className="font-display text-3xl font-semibold">Songs</h1>
    <Link to="/saved-songs" className="text-sm text-primary underline">Review older private saves</Link>
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList><TabsTrigger value="all">All Songs</TabsTrigger><TabsTrigger value="mine">My Posts</TabsTrigger></TabsList>
    </Tabs>
    <Input aria-label="Search title or artist" placeholder="Search title or artist" value={search}
      onChange={(event) => setSearch(event.target.value)} />
    <div className="flex items-center gap-2">
      <label htmlFor="song-sort" className="text-sm">Sort</label>
      <select id="song-sort" value={sortBy} onChange={(event) => {
        setSortBy(event.target.value);
        setDescending(event.target.value !== "title");
      }}>
        <option value="posted">Date posted</option><option value="title">Song title</option>
        <option value="used">Date used</option>
      </select>
      <button type="button" onClick={() => setDescending((value) => !value)}
        aria-label={descending ? "Reverse sort order" : "Restore sort order"}>
        {descending ? "↓" : "↑"}
      </button>
    </div>
    {verification.failed && <p role="status" className="text-sm text-muted-foreground">
      Key verification is temporarily unavailable.
    </p>}
    {error ? <p role="alert">Could not load Songs. Refresh to try again.</p> : null}
    {postId && !loading && !error && !posts.some((post) => post.id === postId) ? (
      <p role="status" className="text-sm text-muted-foreground">That post is no longer available.</p>
    ) : null}
    {visible.length ? (
      visible.map((post) => (
        <SongPostRow
          key={post.id}
          post={post}
          owner={post.posterId === user?.id}
          lastUsedOn={usage.get(post.songId ?? "")}
          userId={user?.id}
          verification={verification.summaries?.get(post.id) && <CommunityKeyControl
            post={post} posts={posts} owner={post.posterId === user?.id}
            summary={verification.summaries.get(post.id)!} context={verification.context} />}
          highlighted={post.id === postId}
          onChanged={() => setReload((value) => value + 1)}
        />
      ))
    ) : loading ? (
      <p role="status">Loading songs…</p>
    ) : !error ? (
      <p className="text-sm text-muted-foreground">No songs found.</p>
    ) : null}
  </main>;
}
