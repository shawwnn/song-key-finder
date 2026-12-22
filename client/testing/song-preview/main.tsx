import "../../global.css";
import { createRoot } from "react-dom/client";

function Preview() {
  return <main className="mx-auto max-w-2xl p-4">Local song preview · sample data</main>;
}

createRoot(document.getElementById("root")!).render(<Preview />);
