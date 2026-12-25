import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { LinkProvider } from "@/context/LinkContext";
import { lazy, Suspense } from "react";
import DashboardSkeleton from "./components/DashboardSkeleton";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "./context/AuthContext";
import RequireSession from "./components/RequireSession";
import BranchPreview from "./pages/Branch";

// Visitors only ever see a public tree, so the editor loads separately.
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Preview = lazy(() => import("./pages/Preview"));
const CreateBranch = lazy(() => import("./pages/CreateBranch"));

const queryClient = new QueryClient();

const App = () => (
  <BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <LinkProvider>
            <MotionConfig reducedMotion="user">
              <Routes>
                <Route
                  path="/"
                  element={<Navigate to="/dashboard" replace />}
                />
                <Route
                  element={
                    <Suspense fallback={<DashboardSkeleton />}>
                      <RequireSession />
                    </Suspense>
                  }
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/preview/:pageId" element={<Preview />} />
                  <Route path="/new-branch" element={<CreateBranch />} />
                </Route>
                <Route path="/:username" element={<BranchPreview />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Sonner
                closeButton
                position="bottom-center"
                richColors
                theme="light"
              />
            </MotionConfig>
          </LinkProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </BrowserRouter>
);

export default App;
