import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BulletinList } from "@/components/bulletin/BulletinList";
import { readPublishedBulletins } from "@/lib/bulletin-repository";

const pageSize = 20;

export default function WhatsNew() {
  const [page, setPage] = useState(0);
  const query = useQuery({
    queryKey: ["bulletins", "history", page],
    queryFn: () => readPublishedBulletins(page * pageSize, pageSize + 1),
    retry: false,
  });
  return (
    <section className="mx-auto w-full max-w-6xl space-y-5 px-5 py-12 sm:px-8">
      <Link to="/" className="text-sm text-primary underline">Back to home</Link>
      <h1 className="font-display text-4xl font-semibold">What's New</h1>
      {query.isLoading ? <p role="status">Loading updates…</p> : query.isError ? (
        <div role="alert">
          <p>Updates could not be loaded.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
        </div>
      ) : query.data?.length ? <BulletinList entries={query.data.slice(0, pageSize)} /> : (
        <p className="text-muted-foreground">There are no published updates on this page.</p>
      )}
      <div className="flex gap-3">
        <Button variant="outline" disabled={page === 0 || query.isFetching} onClick={() => setPage(page - 1)}>
          Newer updates
        </Button>
        <Button variant="outline" disabled={!query.data || query.data.length <= pageSize || query.isFetching}
          onClick={() => setPage(page + 1)}>Older updates</Button>
      </div>
    </section>
  );
}
