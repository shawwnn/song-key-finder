import type { ReactNode } from "react";
import {
  MemoryRouter,
  Outlet,
  Route,
  Routes,
  useMatch,
} from "react-router-dom";
import SongHistoryPage from "@/pages/SongHistoryPage";
import { SongHistoryProvider } from "./SongHistoryProvider";

function TestLayout({ children }: { children: ReactNode }) {
  const history = useMatch("/weekly-setlist/history/:songId");
  return (
    <SongHistoryProvider>
      <div hidden={Boolean(history)}>{children}</div>
      {history && <Outlet />}
    </SongHistoryProvider>
  );
}

export function SongHistoryTestRouter({ children }: { children: ReactNode }) {
  return (
    <MemoryRouter initialEntries={["/weekly-setlist"]}>
      <Routes>
        <Route
          path="/weekly-setlist"
          element={<TestLayout>{children}</TestLayout>}
        >
          <Route path="history/:songId" element={<SongHistoryPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
