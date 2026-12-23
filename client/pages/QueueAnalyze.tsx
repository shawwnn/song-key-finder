import { QueueSubmitForm } from "@/components/analysis/QueueSubmitForm";
import { QueueResultsList } from "@/components/analysis/QueueResultsList";

export default function QueueAnalyze() {
  return <section className="mx-auto w-full max-w-3xl space-y-8 px-4 py-8 sm:px-6">
    <div className="space-y-2">
      <h1 className="font-display text-3xl font-semibold">Analyze songs</h1>
      <p className="text-muted-foreground">Add YouTube links to estimate their musical keys.</p>
    </div>
    <QueueSubmitForm />
    <QueueResultsList />
  </section>;
}
