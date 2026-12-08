import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { AdminCreateSavedSongForm } from "@/components/saved-songs/AdminCreateSavedSongForm";
import { AdminSavedSongRow } from "@/components/saved-songs/AdminSavedSongRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listAdminSavedSongs } from "@/lib/admin-saved-songs-repository";

const PAGE_SIZE = 20;

export function AdminSavedSongsList() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-saved-songs"],
    queryFn: listAdminSavedSongs,
    retry: false,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const refreshAfterCreate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-saved-songs"] });
  };

  const filteredSongs = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return query.data ?? [];

    return (query.data ?? []).filter((song) =>
      [song.songTitle, song.artist ?? "", song.ownerName ?? "", song.ownerEmail ?? ""].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [query.data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredSongs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleSongs = filteredSongs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  if (query.isPending) {
    return <p className="mt-10 text-sm text-muted-foreground">Loading all saved songs…</p>;
  }

  if (query.isError) {
    return (
      <div className="mt-10 rounded-2xl border border-destructive/40 bg-card p-5">
        <p className="font-medium text-foreground">We could not load the admin library.</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => void query.refetch()}>
          <RefreshCw aria-hidden="true" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      <AdminCreateSavedSongForm onSaved={refreshAfterCreate} />
      {!query.data.length ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">No saved songs found</h2>
          <p className="mt-2 text-sm text-muted-foreground">The admin-visible library is empty.</p>
        </div>
      ) : (
        <section className="mt-10" aria-labelledby="admin-saved-songs-heading">
          <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
            Admin edits affect the user&apos;s library. Ownership cannot be changed from this screen.
          </div>
          <h2 id="admin-saved-songs-heading" className="mt-8 font-display text-2xl font-semibold text-foreground">
            All saved keys
          </h2>
          <div className="mt-4">
            <Label htmlFor="admin-saved-song-search">Search title, artist, owner name, or email</Label>
            <Input
              id="admin-saved-song-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="mt-2 max-w-xl"
              placeholder="Search saved songs"
            />
          </div>
          {visibleSongs.length ? (
            <ul className="mt-4 rounded-2xl border border-border bg-card px-5 sm:px-8">
              {visibleSongs.map((song) => <AdminSavedSongRow key={song.id} song={song} />)}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
              No saved songs match this search.
            </div>
          )}
          {totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>Page {currentPage} of {totalPages}</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </section>
      )}
    </>
  );
}
