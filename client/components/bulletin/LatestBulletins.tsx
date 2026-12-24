import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { readPublishedBulletins } from "@/lib/bulletin-repository";
import { BulletinList } from "./BulletinList";

export function LatestBulletins() {
  const query = useQuery({
    queryKey: ["bulletins", "latest"], queryFn: () => readPublishedBulletins(0, 3), retry: false,
  });
  return (
    <section aria-labelledby="whats-new" className="mx-auto w-full max-w-6xl px-5 pt-12 sm:px-8 sm:pt-16">
      <h1 id="whats-new" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">What's New</h1>
      <p className="mb-6 mt-2 text-muted-foreground">Recent updates to SongKeyFinder.</p>
      {query.isLoading ? <p role="status">Loading updates…</p> : query.isError ? (
        <div role="alert" className="space-y-2">
          <p>Updates could not be loaded.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
        </div>
      ) : query.data?.length ? (
        <>
          <BulletinList entries={query.data} />
          <Link to="/whats-new" className="mt-5 inline-block text-sm text-primary underline">View all updates</Link>
        </>
      ) : <p className="text-muted-foreground">Updates will appear here when published.</p>}
    </section>
  );
}
