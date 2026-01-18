import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { Dashboard } from "@/components/Dashboard";
import { BlueprintList } from "@/components/BlueprintList";
import { BlueprintEditor } from "@/components/BlueprintEditor";
import { ContractList } from "@/components/ContractList";
import { ContractCreate } from "@/components/ContractCreate";
import { ContractDetail } from "@/components/ContractDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/blueprints" element={<BlueprintList />} />
            <Route path="/blueprints/new" element={<BlueprintEditor />} />
            <Route path="/blueprints/:id" element={<BlueprintEditor />} />
            <Route path="/contracts" element={<ContractList />} />
            <Route path="/contracts/new" element={<ContractCreate />} />
            <Route path="/contracts/:id" element={<ContractDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
