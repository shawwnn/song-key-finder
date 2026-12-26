import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/auth/AuthProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import Analyze from "./pages/AnalyzeRoute";
import Index from "./pages/Index";
import WhatsNew from "./pages/WhatsNew";
import NotFound from "./pages/NotFound";
import Songs from "./pages/Songs";
import KeyReviews from "./pages/PersonalKeyReviews";
import SavedSongs from "./pages/SavedSongs";
import AdminSavedSongs from "./pages/AdminSavedSongs";
import Admin from "./pages/Admin";
import AdminAdvanced from "./pages/AdminAdvanced";
import WeeklySetlistLayout from "./pages/WeeklySetlistLayout";
import AdminSongBulletin from "./pages/AdminSongBulletin";
import AdminSongLeaders from "./pages/AdminSongLeaders";
import SongRecency from "./pages/SongRecency";
import { registerServiceWorker } from "@/lib/register-service-worker";
import { AnalysisProvider } from "@/analysis/AnalysisProvider";
import { QueueProvider } from "@/analysis/QueueProvider";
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
            <QueueProvider>
            <AnalysisProvider>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Index />} />
                  <Route path="/whats-new" element={<WhatsNew />} />
                  <Route path="/analyze" element={<Analyze />} />
                  <Route path="/songs" element={<Songs />} />
                  <Route path="/my-posts" element={<Songs mineOnly />} />
                  <Route path="/key-reviews" element={<KeyReviews />} />
                  <Route path="/saved-songs" element={<SavedSongs />} />
                  <Route
                    path="/admin/saved-songs"
                    element={<AdminSavedSongs />}
                  />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/advanced" element={<AdminAdvanced />} />
                  <Route path="/admin/song-duplicates" element={<AdminSongBulletin />} />
                  <Route path="/admin/song-leaders" element={<AdminSongLeaders />} />
                  <Route path="/weekly-setlist/*" element={<WeeklySetlistLayout />} />
                  <Route path="/song-recency" element={<SongRecency />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </AnalysisProvider>
            </QueueProvider>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
