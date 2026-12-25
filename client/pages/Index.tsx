import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { KeyResult } from "@/components/analysis/KeyResult";
import { LatestBulletins } from "@/components/bulletin/LatestBulletins";
import { buttonVariants } from "@/components/ui/button";
import { SAMPLE_KEY, SAMPLE_SOURCE_LABEL } from "@/lib/mock-analysis";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Paste a supported link",
    description:
      "Copy the address of a single YouTube video and paste it into the analyzer.",
  },
  {
    title: "Check the link",
    description:
      "SongKeyFinder checks the link format, then shows a sample result.",
  },
  {
    title: "Discover its musical key",
    description:
      "Read the detected key and mode, with a reminder that key detection can be ambiguous.",
  },
  {
    title: "Save the key",
    description:
      "Sign in to keep the song title, key, mode, and optional YouTube link in your personal library.",
  },
];

export default function Index() {
  return (
    <>
      <LatestBulletins />
      <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:pt-32">
        <div className="space-y-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary"
            />
            Personal music-analysis prototype
          </p>
          <h2
            className={cn(
              "font-display text-5xl font-semibold leading-[1.02] tracking-tight text-foreground",
              "sm:text-6xl lg:text-7xl",
            )}
          >
            Find the key of a song.
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Paste a link to a supported YouTube video to see its key and mode, a
            clear starting point for transposing, practicing, or playing along.
          </p>
          <p className="text-sm text-muted-foreground">
            Prototype: results are sample data until audio analysis is built.
          </p>
          <div>
            <Link
              to="/analyze"
              className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
            >
              Analyze a Song
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-10 flex w-64 flex-col gap-4 opacity-[0.1]"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} className="h-px bg-foreground" />
            ))}
          </div>

          <div className="relative flex items-center justify-between gap-3">
            <span className="rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
              Example · sample data
            </span>
          </div>
          <div className="relative mt-12">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Detected key
            </p>
            <KeyResult musicalKey={SAMPLE_KEY} size="compact" />
          </div>
          <figcaption className="relative mt-12 border-t border-border pt-5 text-sm text-muted-foreground">
            {SAMPLE_SOURCE_LABEL}
          </figcaption>
        </figure>
      </section>

      <section
        aria-labelledby="how-it-works"
        className="mx-auto w-full max-w-6xl px-5 pb-28 sm:px-8"
      >
        <div className="border-t border-border pt-16">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
            How it works
          </p>
          <h2
            id="how-it-works"
            className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Four steps from link to saved key
          </h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6 sm:p-7"
              >
                <span className="font-display text-sm font-semibold text-primary">
                  0{index + 1}
                </span>
                <h3 className="mt-8 font-display text-xl font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
