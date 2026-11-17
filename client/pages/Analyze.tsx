import { ArrowRight, Loader } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { ErrorState } from "@/components/analysis/ErrorState";
import { InlineAlert } from "@/components/analysis/InlineAlert";
import { KeyResult } from "@/components/analysis/KeyResult";
import { OutcomePicker } from "@/components/analysis/OutcomePicker";
import { ProcessingIndicator } from "@/components/analysis/ProcessingIndicator";
import { UncertainResult } from "@/components/analysis/UncertainResult";
import { UrlInput } from "@/components/analysis/UrlInput";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DETECTION_NOTE,
  ERROR_COPY,
  getUrlValidationMessage,
  PROCESSING_NOTE,
  SUPPORTED_SOURCE_NOTICE,
  UNCERTAIN_COPY,
  VALID_URL_MESSAGE,
} from "@/lib/analysis-copy";
import {
  getMockOutcome,
  MOCK_PROCESSING_MS,
  type MockOutcome,
  type MockScenario,
} from "@/lib/mock-analysis";
import { validateSongUrl } from "@/lib/validate-song-url";
import { cn } from "@/lib/utils";

type Phase =
  | { status: "idle" }
  | { status: "processing"; videoId: string; scenario: MockScenario }
  | { status: "complete"; videoId: string; outcome: MockOutcome };

export default function Analyze() {
  const [url, setUrl] = useState("");
  const [touched, setTouched] = useState(false);
  const [scenario, setScenario] = useState<MockScenario>("sample");
  const [phase, setPhase] = useState<Phase>({ status: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);

  const validation = validateSongUrl(url);
  const isProcessing = phase.status === "processing";
  const fieldError =
    touched && validation.status !== "valid"
      ? getUrlValidationMessage(validation)
      : null;
  const fieldHelper =
    validation.status === "valid"
      ? VALID_URL_MESSAGE
      : "Use the full address of one YouTube video.";
  const isSubmitDisabled = isProcessing || validation.status !== "valid";

  useEffect(() => {
    if (phase.status !== "processing") return;

    const { videoId, scenario: activeScenario } = phase;
    const timer = window.setTimeout(() => {
      setPhase({
        status: "complete",
        videoId,
        outcome: getMockOutcome(activeScenario),
      });
    }, MOCK_PROCESSING_MS);

    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase.status === "complete") {
      resultRef.current?.focus();
    }
  }, [phase.status]);

  const startAnalysis = (videoId: string) => {
    setPhase({ status: "processing", videoId, scenario });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (validation.status === "valid") {
      startAnalysis(validation.videoId);
    }
  };

  const returnToForm = () => {
    setPhase({ status: "idle" });
  };

  const startOver = () => {
    setUrl("");
    setTouched(false);
    setPhase({ status: "idle" });
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
      <div className="space-y-4">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Analyze a Song
        </h1>
        {phase.status !== "complete" && (
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Paste a link to one YouTube video. SongKeyFinder checks the link
            format, then runs a prototype analysis that returns sample data.
          </p>
        )}
      </div>

      {phase.status !== "complete" && (
        <div className="mt-10 space-y-8">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8"
          >
            <InlineAlert>{SUPPORTED_SOURCE_NOTICE}</InlineAlert>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <UrlInput
                  value={url}
                  onChange={setUrl}
                  onBlur={() => setTouched(true)}
                  error={fieldError}
                  helper={fieldHelper}
                  disabled={isProcessing}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitDisabled}
                className="w-full sm:mt-[1.875rem] sm:w-auto sm:min-w-40"
              >
                {isProcessing ? (
                  <>
                    <Loader
                      className="motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                    Analyzing
                  </>
                ) : (
                  <>
                    Analyze
                    <ArrowRight aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {PROCESSING_NOTE}
            </p>
          </form>

          <OutcomePicker
            value={scenario}
            onChange={setScenario}
            disabled={isProcessing}
          />

          {phase.status === "processing" && (
            <div className="space-y-4">
              <ProcessingIndicator
                title="Running prototype analysis"
                description="Using sample data only. No audio from your link is being analyzed."
                sourceLabel="YouTube link · title unavailable in prototype"
              />
              <div className="flex justify-center">
                <Button variant="ghost" onClick={returnToForm}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {phase.status === "complete" && (
        <div ref={resultRef} tabIndex={-1} className="mt-10 outline-hidden">
          <OutcomeView
            outcome={phase.outcome}
            onRetry={() => startAnalysis(phase.videoId)}
            onEdit={returnToForm}
            onStartOver={startOver}
          />
        </div>
      )}
    </div>
  );
}

interface OutcomeViewProps {
  outcome: MockOutcome;
  onRetry: () => void;
  onEdit: () => void;
  onStartOver: () => void;
}

function OutcomeView({
  outcome,
  onRetry,
  onEdit,
  onStartOver,
}: OutcomeViewProps) {
  if (outcome.status === "success") {
    return (
      <section className="flex flex-col gap-10 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PrototypeBadge>Sample result · not a real analysis</PrototypeBadge>
          <p className="text-sm text-muted-foreground">{outcome.sourceLabel}</p>
        </div>

        <div className="space-y-5">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Sample key
          </p>
          <KeyResult musicalKey={outcome.key} />
        </div>

        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          {DETECTION_NOTE}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={onStartOver}>
            Analyze another song
          </Button>
          <Link
            to="/"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}
          >
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  if (outcome.status === "uncertain") {
    return (
      <div className="space-y-4">
        <PrototypeBadge>Prototype outcome · mock data</PrototypeBadge>
        <UncertainResult
          title={UNCERTAIN_COPY.title}
          description={UNCERTAIN_COPY.description}
          candidates={outcome.candidates}
        >
          <Button size="lg" onClick={onStartOver}>
            Analyze another song
          </Button>
          <Button variant="secondary" size="lg" onClick={onEdit}>
            Edit link
          </Button>
        </UncertainResult>
      </div>
    );
  }

  const copy = ERROR_COPY[outcome.reason];
  return (
    <div className="space-y-4">
      <PrototypeBadge>
        Prototype outcome · not a real service error
      </PrototypeBadge>
      <ErrorState title={copy.title} description={copy.description}>
        {copy.retryable && (
          <Button size="lg" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Button variant="secondary" size="lg" onClick={onEdit}>
          Edit link
        </Button>
      </ErrorState>
    </div>
  );
}

function PrototypeBadge({ children }: { children: string }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
      {children}
    </span>
  );
}
