import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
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
  const [posts, setPosts] = useState<SongPost[]>([]);
  const [usage, setUsage] = useState<Map<string, string>>(new Map());
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("posted");
  const [descending, setDescending] = useState(true);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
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
  const visible = useMemo(() => posts
    .filter((post) => tab === "all" || post.posterId === user?.id)
    .filter((post) => `${post.title} ${post.artist ?? ""}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const result = sortBy === "title" ? a.title.localeCompare(b.title) :
        sortBy === "used" ? compareUsage(a, b, usage, descending) :
        a.createdAt.localeCompare(b.createdAt);
      return descending ? -result : result;
    }),
  [posts, tab, user?.id, search, sortBy, descending, usage]);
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
    {error ? <p role="alert">Could not load Songs. Refresh to try again.</p> : null}
    {visible.length ? (
      visible.map((post) => (
        <SongPostRow
          key={post.id}
          post={post}
          owner={post.posterId === user?.id}
          lastUsedOn={usage.get(post.songId ?? "")}
          userId={user?.id}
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
