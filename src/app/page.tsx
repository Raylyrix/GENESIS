"use client";

import { Spreadsheet } from "@/components/spreadsheet";
import { DynamicIsland } from "@/components/dynamic-island";
import { EmailComposer } from "@/components/email-composer";
import { Scheduler } from "@/components/scheduler";
import { CommandPalette } from "@/components/command-palette";
import { useApp } from "@/context/app-context";
import { ClientOnly } from "@/components/client-only";

export default function Home() {
  const { activeView, setActiveView } = useApp();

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
