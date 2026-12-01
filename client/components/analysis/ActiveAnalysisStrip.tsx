import { Link } from "react-router-dom";

import { useActiveAnalysis } from "@/analysis/AnalysisProvider";

function shortUrl(value: string): string {
  try {
    const url = new URL(value);
    const path = `${url.pathname}${url.search}`;
    return `${url.hostname}${path.length > 28 ? `${path.slice(0, 25)}…` : path}`;
  } catch {
    return value.length > 32 ? `${value.slice(0, 29)}…` : value;
  }
}

export function ActiveAnalysisStrip() {
  const analysis = useActiveAnalysis();
  if (!analysis || analysis.status !== "processing") return null;

  return (
    <div className="border-b border-primary/20 bg-primary/5 px-5 py-3 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-medium text-foreground">
          Analysis in progress
        </span>
        <span className="text-muted-foreground">
          {analysis.title ?? "Analyzing YouTube video"}
        </span>
        <span className="text-muted-foreground">{shortUrl(analysis.url)}</span>
        <Link
          to="/analyze"
          className="font-medium text-primary underline underline-offset-4"
        >
          View analysis
        </Link>
      </div>
    </div>
  );
}
