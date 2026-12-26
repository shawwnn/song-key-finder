import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonalReviewRow } from "./PersonalReviewRow";
import { listPersonalReviews } from "./personal-review-repository";

export function PersonalReviewList({ userId }: { userId: string }) {
  const [history, setHistory] = useState(false);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(input.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [input]);
  const query = useInfiniteQuery({
    queryKey: ["personal-key-reviews", userId, history, search],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => listPersonalReviews(search, pageParam, history),
    getNextPageParam: (page) => page.next,
    refetchInterval: 60_000,
    retry: false,
  });
  const entries = query.data?.pages.flatMap((page) => page.entries) ?? [];
  return <>
    <div className="sticky top-16 z-30 space-y-3 border-y border-border bg-background py-3">
      <div role="group" aria-label="Review views" className="flex gap-2">
        <Button variant={history ? "outline" : "default"} aria-pressed={!history}
          onClick={() => setHistory(false)}>Needs review</Button>
        <Button variant={history ? "default" : "outline"} aria-pressed={history}
          onClick={() => setHistory(true)}>Reviewed</Button>
      </div>
      <Input aria-label="Search songs or artists" placeholder="Search songs or artists"
        maxLength={100} value={input} onChange={(event) => setInput(event.target.value)} />
    </div>
    {query.isPending && <p role="status">Loading reviews…</p>}
    {query.isError && <div role="alert">Could not load reviews.
      <Button onClick={() => void query.refetch()}>Retry</Button>
    </div>}
    {entries.map((entry) => <PersonalReviewRow key={entry.post.id} entry={entry} history={history} />)}
    {!query.isPending && !query.isError && !entries.length && <p className="py-4">
      {search ? "No matching reviews." : history ? "No completed reviews yet." : "You're all caught up."}
    </p>}
    {query.hasNextPage && <Button variant="outline" disabled={query.isFetchingNextPage}
      onClick={() => void query.fetchNextPage()}>Load more</Button>}
  </>;
}
