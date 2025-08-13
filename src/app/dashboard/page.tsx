
"use client";

import { Spreadsheet } from "@/components/spreadsheet";
import { DynamicIsland } from "@/components/dynamic-island";
import { EmailComposer } from "@/components/email-composer";
import { Scheduler } from "@/components/scheduler";
import { CommandPalette } from "@/components/command-palette";
import { useApp } from "@/context/app-context";
import { ClientOnly } from "@/components/client-only";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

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
    <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
      <ClientOnly>
        <DynamicIsland />
      </ClientOnly>
      <main className="flex-1 overflow-hidden">
        <Spreadsheet />
      </main>
      
      <EmailComposer 
        open={activeView === 'email'} 
        onOpenChange={(open) => !open && setActiveView(null)} 
      />
      <Scheduler
        open={activeView === 'scheduler'}
        onOpenChange={(open) => !open && setActiveView(null)}
      />
      <CommandPalette 
         open={activeView === 'ai'}
         onOpenChange={(open) => !open && setActiveView(null)}
      />
    </div>
  );
}

