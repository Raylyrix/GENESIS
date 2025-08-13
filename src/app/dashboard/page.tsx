
"use client";

import { Spreadsheet } from "@/components/spreadsheet";
import { DynamicIsland } from "@/components/dynamic-island";
import { EmailComposer } from "@/components/email-composer";
import { Scheduler } from "@/components/scheduler";
import { GenesisChat } from "@/components/genesis-chat";
import { useApp } from "@/context/app-context";
import { ClientOnly } from "@/components/client-only";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Rocket } from "lucide-react";

export default function DashboardPage() {
  const { activeView, setActiveView } = useApp();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
        <ClientOnly>
          <DynamicIsland />
        </ClientOnly>
        <div className="flex flex-1 overflow-hidden">
            <Sidebar>
                <SidebarHeader>
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-primary/20 rounded-lg">
                           <Rocket className="h-5 w-5 text-primary" />
                        </div>
                        <h2 className="text-lg font-semibold">Genesis AI</h2>
                    </div>
                </SidebarHeader>
                <GenesisChat />
            </Sidebar>
            <SidebarInset>
                 <main className="flex-1 overflow-hidden p-4">
                    <Spreadsheet />
                </main>
            </SidebarInset>
        </div>
        
        <EmailComposer 
          open={activeView === 'email'} 
          onOpenChange={(open) => !open && setActiveView(null)} 
        />
        <Scheduler
          open={activeView === 'scheduler'}
          onOpenChange={(open) => !open && setActiveView(null)}
        />
      </div>
    </SidebarProvider>
  );
}
