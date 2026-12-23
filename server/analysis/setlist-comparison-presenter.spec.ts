import { expect, it } from "vitest";
import { presentSetlistComparison, type SetlistComparisonRecord } from "./setlist-comparison-presenter";

it("exposes comparison values without provider or lease credentials", () => {
  const snapshot = { itemId: "item", title: "Song", key: "D" };
  const row = {
    current: snapshot,
    entry: {
      id: "entry", url: "https://youtu.be/dQw4w9WgXcQ", status: "complete",
      created_at: "2026-01-01T00:00:00Z", completed_at: "2026-01-01T01:00:00Z",
      provider_job_id: "secret-provider", lease_token: "secret-lease",
      comparison_snapshot: snapshot, metadata_status: "available",
      source_metadata: { title: "Source", author: null }, result: { key: { tonic: "C", mode: "Major" } },
    },
  } as unknown as SetlistComparisonRecord;
  const result = presentSetlistComparison(row);
  expect(result?.expiresAt).toBe(Date.parse("2026-01-02T01:00:00Z"));
  expect(result?.metadata?.title).toBe("Source");
  expect(JSON.stringify(result)).not.toContain("secret-");
});
