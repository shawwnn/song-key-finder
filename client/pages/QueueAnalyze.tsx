import { useLocation } from "react-router-dom";
import { QueueSubmitForm } from "@/components/analysis/QueueSubmitForm";
import { QueueResultsList } from "@/components/analysis/QueueResultsList";

export default function QueueAnalyze() {
  const location = useLocation();
  const freshForm = (location.state as { startNewAnalysis?: boolean } | null)?.startNewAnalysis;
  return <section className="mx-auto w-full max-w-3xl space-y-8 px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
    <div className="space-y-2">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Analyze a Song</h1>
      <p className="text-muted-foreground">Add YouTube links to estimate their musical keys.</p>
    </div>
    <QueueSubmitForm key={freshForm ? location.key : "default"} />
    <QueueResultsList />
  </section>;
}
