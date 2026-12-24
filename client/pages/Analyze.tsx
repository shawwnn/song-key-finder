import { ArrowRight, Loader } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { AnalysisResponse } from "@shared/api";
import { ErrorState } from "@/components/analysis/ErrorState";
import { KeyResult } from "@/components/analysis/KeyResult";
import { ProcessingIndicator } from "@/components/analysis/ProcessingIndicator";
import {
  SaveAnalysisResult,
  type AnalysisSongToSave,
} from "@/components/analysis/SaveAnalysisResult";
import { UrlInput } from "@/components/analysis/UrlInput";
import { PublishGuestAnalysis } from "@/components/analysis/PublishGuestAnalysis";
import { PublishAnalysis } from "@/components/analysis/PublishAnalysis";
import { useAuth } from "@/auth/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  readPendingSavedSong,
  clearPendingSavedSong,
} from "@/lib/pending-saved-song";
import { savedSongInputSchema } from "@/lib/saved-song";
import { validateSongUrl } from "@/lib/validate-song-url";
import type { MusicalKey } from "@/lib/mock-analysis";
import { cn } from "@/lib/utils";
import {
  DETECTION_NOTE,
  PROCESSING_NOTE,
  PROCESSING_STAGES,
} from "@/lib/analysis-copy";
import {
  useActiveAnalysis,
  useConfirmAnalysisLeave,
  useAnalysisManager,
} from "@/analysis/AnalysisProvider";
import { AnalysisCancelledError } from "@/analysis/analysis-manager";

type Phase = "idle" | "processing" | "complete" | "error";
const toMusicalKey = (
  key: NonNullable<AnalysisResponse["key"]>,
): MusicalKey => ({ tonic: key.tonic, mode: key.mode });

function toSongToSave(
  key: NonNullable<AnalysisResponse["key"]>,
  sourceUrl: string,
): AnalysisSongToSave | null {
  const parsed = savedSongInputSchema.safeParse({
    songTitle: "Result",
    keyTonic: key.tonic,
    mode: key.mode,
    sourceUrl,
  });
  return parsed.success
    ? {
        keyTonic: parsed.data.keyTonic,
        mode: parsed.data.mode,
        sourceUrl: parsed.data.sourceUrl,
      }
    : null;
}

export default function Analyze() {
  const { status, user } = useAuth();
  const analysisManager = useAnalysisManager();
  const confirmAnalysisLeave = useConfirmAnalysisLeave();
  const activeAnalysis = useActiveAnalysis();
  const [url, setUrl] = useState("");
  const [touched, setTouched] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<AnalysisResponse>();
  const [error, setError] = useState({
    code: "ANALYSIS_FAILED",
    message: "We could not complete this analysis.",
  });
  const [elapsed, setElapsed] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [replacementUrl, setReplacementUrl] = useState<string | null>(null);
  const [stopConfirmationOpen, setStopConfirmationOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [isSaveFormOpen, setIsSaveFormOpen] = useState(false);
  const [restoredPendingSong, setRestoredPendingSong] =
    useState<AnalysisSongToSave>();
  const [pendingSaveFeedback, setPendingSaveFeedback] = useState<string | null>(
    null,
  );
  const restoredForUserRef = useRef<string | null>(null);
  const validation = validateSongUrl(url);
  const fieldError =
    touched && validation.status !== "valid"
      ? "Enter a valid YouTube video URL."
      : null;
  useEffect(() => {
    if (phase === "complete" || phase === "error") resultRef.current?.focus();
  }, [phase]);
  useEffect(() => {
    if (phase !== "processing" || !activeAnalysis?.startedAt) return;
    const updateElapsed = () =>
      setElapsed(
        Math.max(0, Math.floor((Date.now() - activeAnalysis.startedAt) / 1000)),
      );
    updateElapsed();
    const timer = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(timer);
  }, [activeAnalysis?.startedAt, phase]);
  useEffect(() => {
    if (
      status !== "signedIn" ||
      !user ||
      restoredForUserRef.current === user.id
    )
      return;
    restoredForUserRef.current = user.id;
    const pending = readPendingSavedSong();
    if (pending.status === "ready") setRestoredPendingSong(pending.value);
    if (pending.status === "expired" || pending.status === "invalid")
      setPendingSaveFeedback(
        "Your pending save could not be restored. You can add the song manually in Saved Songs.",
      );
  }, [status, user]);
  useEffect(() => {
    if (!activeAnalysis) return;
    setUrl(activeAnalysis.url);
    setElapsed(Math.floor((Date.now() - activeAnalysis.startedAt) / 1000));
    if (activeAnalysis.status === "processing") setPhase("processing");
    if (activeAnalysis.status === "complete" && activeAnalysis.response) {
      setResult(activeAnalysis.response);
      setPhase("complete");
    }
    if (activeAnalysis.status === "failed") {
      setError(
        activeAnalysis.response?.error ?? {
          code: "PROVIDER_UNAVAILABLE",
          message: "The analysis service is unavailable.",
        },
      );
      setPhase("error");
    }
  }, [activeAnalysis]);
  async function startAnalysis(nextUrl: string) {
    setStopped(false);
    setPhase("processing");
    setElapsed(0);
    try {
      await analysisManager.start(
        nextUrl,
        status === "signedIn" ? (user?.id ?? null) : null,
      );
    } catch (caught) {
      if (caught instanceof AnalysisCancelledError) return;
      setError(
        typeof caught === "object" && caught && "code" in caught
          ? (caught as { code: string; message: string })
          : {
              code: "PROVIDER_UNAVAILABLE",
              message:
                caught instanceof Error
                  ? caught.message
                  : "The analysis service is temporarily unavailable.",
            },
      );
      setPhase("error");
    }
  }
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (validation.status !== "valid") return;
    if (activeAnalysis?.status === "processing") {
      setReplacementUrl(url);
      return;
    }
    await startAnalysis(url);
  }
  const confirmReplacement = async () => {
    if (!replacementUrl) return;
    const nextUrl = replacementUrl;
    setReplacementUrl(null);
    await startAnalysis(nextUrl);
  };
  const stopAnalysis = async () => {
    setStopConfirmationOpen(false);
    setIsStopping(true);
    setPhase("idle");
    setResult(undefined);
    setStopped(true);
    clearPendingSavedSong();
    setRestoredPendingSong(undefined);
    try {
      await analysisManager.stop();
    } finally {
      setIsStopping(false);
    }
  };
  const reset = async () => {
    if (!(await confirmAnalysisLeave())) return;
    await analysisManager.stop();
    clearPendingSavedSong();
    setRestoredPendingSong(undefined);
    setPhase("idle");
    setResult(undefined);
    setStopped(false);
  };
  const resultSong = result?.key ? toSongToSave(result.key, url) : null;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
      <Dialog
        open={replacementUrl !== null}
        onOpenChange={(open) => !open && setReplacementUrl(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Analysis in progress</DialogTitle>
            <DialogDescription>
              One song is already being analyzed. Would you like to wait or
              replace it with this new song?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setReplacementUrl(null)}>
              Wait
            </Button>
            <Button onClick={() => void confirmReplacement()}>
              Replace analysis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={stopConfirmationOpen}
        onOpenChange={setStopConfirmationOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop this analysis?</AlertDialogTitle>
            <AlertDialogDescription>
              You will not receive a result from this analysis. The upstream
              service may still finish processing it, so keep waiting if you
              only opened this by mistake.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep waiting</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={stopAnalysis}
            >
              Stop analysis
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <h1
        className={cn(
          "font-display text-4xl font-semibold tracking-tight",
          "text-foreground sm:text-5xl",
        )}
      >
        Analyze a Song
      </h1>
      {phase === "idle" && (
        <>
          {stopped && (
            <p
              className={cn(
                "mt-8 rounded-lg border border-border bg-card p-4 text-sm",
                "text-muted-foreground",
              )}
            >
              This analysis was stopped. No result was confirmed.
            </p>
          )}
          {restoredPendingSong ? (
            <div className="mt-8 max-w-2xl rounded-2xl border border-border bg-card p-5 sm:p-8">
              {user && <PublishGuestAnalysis userId={user.id} song={restoredPendingSong}
                onCancel={() => { clearPendingSavedSong(); setRestoredPendingSong(undefined); }} />}
            </div>
          ) : null}
          {pendingSaveFeedback ? (
            <p
              role="status"
              className={cn(
                "mt-8 rounded-lg border border-border bg-card p-4 text-sm",
                "text-muted-foreground",
              )}
            >
              {pendingSaveFeedback}{" "}
              <Link
                to="/saved-songs"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Open Saved Songs
              </Link>
            </p>
          ) : null}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8"
          >
            <p className="text-sm text-muted-foreground">
              Paste a public YouTube link. Magic Chords will analyze it and
              return the estimated key. Processing can take up to two minutes.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <UrlInput
                  value={url}
                  onChange={setUrl}
                  onBlur={() => setTouched(true)}
                  error={fieldError}
                  helper="Use the full address of one YouTube video."
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={validation.status !== "valid" || isStopping}
                className="w-full sm:mt-[1.875rem] sm:w-auto"
              >
                {isStopping ? "Stopping…" : "Analyze"}{" "}
                {!isStopping && <ArrowRight aria-hidden="true" />}
              </Button>
            </div>
          </form>
        </>
      )}
      {phase === "processing" &&
        (() => {
          const stage =
            [...PROCESSING_STAGES]
              .reverse()
              .find((item) => elapsed >= item.after) ?? PROCESSING_STAGES[0];
          return (
            <div className="mt-10 space-y-4">
              <ProcessingIndicator
                title={stage.title}
                description={stage.description}
                sourceLabel={`YouTube link · ${elapsed}s elapsed`}
              />
              <div className="flex justify-center gap-3">
                {elapsed >= 120 && (
                  <Button variant="secondary" onClick={() => setElapsed(120)}>
                    Keep waiting
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => setStopConfirmationOpen(true)}
                  disabled={isStopping}
                >
                  Stop analysis
                </Button>
              </div>
            </div>
          );
        })()}
      {phase === "error" && (
        <div ref={resultRef} tabIndex={-1} className="mt-10 outline-hidden">
          <ErrorState
            title={
              error.code === "ANALYSIS_TIMEOUT"
                ? "Analysis is taking too long"
                : error.code === "RATE_LIMITED"
                  ? "Too many analyses were requested"
                  : error.code === "INVALID_PROVIDER_RESULT"
                    ? "We could not produce a reliable key"
                    : "Analysis unavailable"
            }
            description={error.message}
            code={error.code}
          >
            <Button onClick={reset}>Try again</Button>
          </ErrorState>
        </div>
      )}
      {phase === "complete" && result?.key && (
        <section
          ref={resultRef}
          tabIndex={-1}
          className={cn(
            "mt-10 space-y-8 rounded-2xl border border-border bg-card p-6",
            "outline-hidden sm:p-10",
          )}
        >
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Analysis complete
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-foreground">
              Your song has been analyzed
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We estimated the musical key from the audio associated with this
              YouTube video.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-4">
            <p className="font-medium text-foreground">
              {activeAnalysis?.title ?? "Analyzed YouTube video"}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block break-all text-sm text-primary underline underline-offset-4"
            >
              {url}
            </a>
          </div>
          <KeyResult musicalKey={toMusicalKey(result.key)} />
          {result.key.confidence !== undefined && (
            <p className="text-sm text-muted-foreground">
              Estimated confidence: {Math.round(result.key.confidence * 100)}%
            </p>
          )}
          {result.alternatives?.length ? (
            <div>
              <p className="text-sm font-medium text-foreground">
                Alternative possible keys
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {result.alternatives
                  .map((key) => `${key.tonic} ${key.mode}`)
                  .join(" · ")}
              </p>
            </div>
          ) : null}
          <p className="text-sm text-muted-foreground">{DETECTION_NOTE}</p>
          {resultSong && status === "signedIn" && user ? (
            <PublishAnalysis key={`${user.id}:${url}:${resultSong.keyTonic}:${resultSong.mode}`}
              userId={user.id} posterName={user.user_metadata.full_name ?? "Community member"} song={resultSong} />
          ) : resultSong ? (
            <SaveAnalysisResult
              song={resultSong}
              onOpenChange={setIsSaveFormOpen}
              onSaved={() => analysisManager.markResultSaved()}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              This result cannot be saved automatically. You can add it manually
              in Saved Songs.
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={reset} disabled={isSaveFormOpen}>
              Analyze another song
            </Button>
            <Link
              to="/"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
              )}
            >
              Back to home
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
