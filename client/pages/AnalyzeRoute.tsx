import { useQueue } from "@/analysis/QueueProvider";
import Analyze from "./Analyze";
import QueueAnalyze from "./QueueAnalyze";

export default function AnalyzeRoute() {
  const queue = useQueue();
  return queue?.enabled ? <QueueAnalyze /> : <Analyze />;
}
