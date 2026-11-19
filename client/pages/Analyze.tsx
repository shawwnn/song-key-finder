import { ArrowRight, Loader } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { AnalysisResponse } from "@shared/api";
import { ErrorState } from "@/components/analysis/ErrorState";
import { KeyResult } from "@/components/analysis/KeyResult";
import { ProcessingIndicator } from "@/components/analysis/ProcessingIndicator";
import { UrlInput } from "@/components/analysis/UrlInput";
import { Button, buttonVariants } from "@/components/ui/button";
import { validateSongUrl } from "@/lib/validate-song-url";
import type { MusicalKey } from "@/lib/mock-analysis";
import { cn } from "@/lib/utils";

type Phase = "idle" | "processing" | "complete" | "error";
const toMusicalKey = (key: NonNullable<AnalysisResponse["key"]>): MusicalKey => ({ tonic: key.tonic, mode: key.mode });

export default function Analyze() {
  const [url, setUrl] = useState(""); const [touched, setTouched] = useState(false); const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<AnalysisResponse>(); const [error, setError] = useState("Analysis failed."); const resultRef = useRef<HTMLDivElement>(null);
  const validation = validateSongUrl(url); const fieldError = touched && validation.status !== "valid" ? "Enter a valid YouTube video URL." : null;
  useEffect(() => { if (phase === "complete" || phase === "error") resultRef.current?.focus(); }, [phase]);
  async function handleSubmit(event: FormEvent) { event.preventDefault(); setTouched(true); if (validation.status !== "valid") return; setPhase("processing");
    try { const submit = await fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) }); let response = await submit.json() as AnalysisResponse;
      if (!submit.ok || response.status === "failed") throw new Error(response.error?.message ?? "The provider could not start this analysis.");
      for (let attempt = 0; attempt < 60 && response.status === "processing"; attempt++) { await new Promise((resolve) => window.setTimeout(resolve, 2000)); const poll = await fetch(`/api/analyze/${encodeURIComponent(response.analysisToken)}`); response = await poll.json() as AnalysisResponse; }
      if (response.status !== "complete" || !response.key) throw new Error(response.error?.message ?? "Analysis timed out. Please try again."); setResult(response); setPhase("complete");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Analysis failed."); setPhase("error"); }
  }
  const reset = () => { setPhase("idle"); setResult(undefined); };
  return <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20"><h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Analyze a Song</h1>
    {phase === "idle" && <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8"><p className="text-sm text-muted-foreground">Paste a public YouTube link. Magic Chords will analyze it and return the estimated key.</p><div className="flex flex-col gap-4 sm:flex-row sm:items-start"><div className="min-w-0 flex-1"><UrlInput value={url} onChange={setUrl} onBlur={() => setTouched(true)} error={fieldError} helper="Use the full address of one YouTube video." /></div><Button type="submit" size="lg" disabled={validation.status !== "valid"} className="w-full sm:mt-[1.875rem] sm:w-auto">Analyze <ArrowRight aria-hidden="true" /></Button></div></form>}
    {phase === "processing" && <div className="mt-10"><ProcessingIndicator title="Analyzing your YouTube video" description="Magic Chords is processing the song. This may take a moment." sourceLabel="YouTube link" /></div>}
    {phase === "error" && <div ref={resultRef} tabIndex={-1} className="mt-10 outline-hidden"><ErrorState title="Analysis unavailable" description={error}><Button onClick={reset}>Try again</Button></ErrorState></div>}
    {phase === "complete" && result?.key && <section ref={resultRef} tabIndex={-1} className="mt-10 space-y-8 rounded-2xl border border-border bg-card p-6 outline-hidden sm:p-10"><p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Estimated key</p><KeyResult musicalKey={toMusicalKey(result.key)} />{result.key.confidence !== undefined && <p className="text-sm text-muted-foreground">Confidence: {Math.round(result.key.confidence * 100)}%</p>}{result.alternatives?.length ? <div><p className="text-sm font-medium text-foreground">Alternative results</p><p className="mt-2 text-sm text-muted-foreground">{result.alternatives.map((key) => `${key.tonic} ${key.mode}`).join(" · ")}</p></div> : null}<p className="text-sm text-muted-foreground">Key detection is an estimate and may be affected by modulation or ambiguity.</p><div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" onClick={reset}>Analyze another song</Button><Link to="/" className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>Back to home</Link></div></section>}
  </div>;
}
