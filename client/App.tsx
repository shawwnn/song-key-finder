import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/auth/AuthProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import Analyze from "./pages/Analyze";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SavedSongs from "./pages/SavedSongs";
import AdminSavedSongs from "./pages/AdminSavedSongs";
import Admin from "./pages/Admin";
import AdminSongLeaders from "./pages/AdminSongLeaders";
import AdminSongBulletin from "./pages/AdminSongBulletin";
import WeeklySetlistLayout from "./pages/WeeklySetlistLayout";
import SongHistoryPage from "./pages/SongHistoryPage";
import SongRecency from "./pages/SongRecency";
import { registerServiceWorker } from "@/lib/register-service-worker";
import { AnalysisProvider } from "@/analysis/AnalysisProvider";
import { warmApi } from "@/lib/api-readiness";
import { useEffect } from "react";

const queryClient = new QueryClient();

registerServiceWorker();

const App = () => {
  useEffect(() => {
    void warmApi();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AnalysisProvider>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Index />} />
                  <Route path="/analyze" element={<Analyze />} />
                  <Route path="/saved-songs" element={<SavedSongs />} />
                  <Route
                    path="/admin/saved-songs"
                    element={<AdminSavedSongs />}
                  />
                  <Route
                    path="/admin/song-duplicates"
                    element={<AdminSongBulletin />}
                  />
                  <Route path="/admin/song-leaders" element={<AdminSongLeaders />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route
                    path="/weekly-setlist"
                    element={<WeeklySetlistLayout />}
                  >
                    <Route
                      path="history/:songId"
                      element={<SongHistoryPage />}
                    />
                  </Route>
                  <Route path="/song-recency" element={<SongRecency />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </AnalysisProvider>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
