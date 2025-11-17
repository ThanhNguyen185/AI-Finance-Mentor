import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigation } from "@/components/ui/navigation";
import { FinanceProvider } from "@/contexts/FinanceContext";

// Import pages
import Index from "./pages/Index";
import AddTransaction from "./pages/AddTransaction";
import Goals from "./pages/Goals";
import Challenges from "./pages/Challenges";
import Reports from "./pages/Reports";
import Chat from "./pages/Chat";
import Assets from "./pages/Assets";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <FinanceProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="flex min-h-screen bg-background">
            <Navigation />
            <main className="flex-1">
              <div className="container mx-auto px-4 py-8 lg:px-8">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/add-transaction" element={<AddTransaction />} />
                  <Route path="/goals" element={<Goals />} />
                  <Route path="/challenges" element={<Challenges />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/chat" element={<Chat />} />
                  <Route path="/assets" element={<Assets />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </main>
          </div>
        </BrowserRouter>
      </FinanceProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
